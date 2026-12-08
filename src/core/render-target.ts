import { Nullable } from '../util/nullable';
import { DestroyableResource } from '../util/destroyable';
import { GPUTextureResource } from './resource/gpu-texture-resource';
import { GPUTexturePool } from './render/gpu-texture-pool';
import { UUIDGenerator } from '../util/uuid';
import { BaseTexture } from '../texture/base-texture';
import { TextureManager } from '../texture/texture-manager';
import { TEXTURE_FORMAT } from '../constant';
import { COLOR_SPACE } from '../color/color-space';

/**
 * 渲染目标配置。
 * @group 引擎
 */
export interface RenderTargetConfig {
    /** 目标宽度（像素） */
    width: number;
    /** 目标高度（像素） */
    height: number;
    /** 颜色格式，默认取 Canvas 首选格式 */
    format?: GPUTextureFormat;
    /** 颜色空间；rgba16float 默认线性，其他格式默认 sRGB。 */
    colorSpace?: COLOR_SPACE;
    /** 是否启用深度/模板，默认 true */
    depthEnabled?: boolean;
    /** 深度/模板格式，默认 `depth24plus-stencil8` */
    depthStencilFormat?: GPUTextureFormat;
    /**
     * 深度纹理是否可用于**采样**（`TEXTURE_BINDING`），默认 `true`。
     *
     * 需要 SSAO 等读取深度的后处理时必须有该 usage；设为 `false` 可回到
     * 「仅作渲染附件」的精简用法（此时 `depthTextureView` 返回 null）。
     */
    depthTextureBinding?: boolean;
    /** 颜色附件采样数（MSAA），默认 1 */
    sampleCount?: number;
    /** 颜色纹理 usage，默认 `RENDER_ATTACHMENT | TEXTURE_BINDING` */
    usage?: GPUTextureUsageFlags;
}

/**
 * 渲染目标（离屏渲染目标）：持有颜色纹理、可选的深度/模板与多重采样纹理。
 *
 * @remarks
 * 支持 HDR（rgba16float）、MSAA，以及可采样的深度纹理（供 SSAO 等后处理读取）。
 * `resize` 会向 {@link GPUTexturePool} 归还并重取纹理以复用显存；`destroy` 释放全部资源。
 * @group 引擎
 */
export class RenderTarget implements DestroyableResource {
    public readonly id = UUIDGenerator.generate();

    private _depthStencilTextureRes: Nullable<GPUTextureResource> = null;
    private _format: GPUTextureFormat;
    private _colorSpace: COLOR_SPACE;
    private _sampleCount: number;
    private _depthEnabled: boolean;
    /** 深度纹理是否带 `TEXTURE_BINDING`（可采样） */
    private _depthTextureBinding: boolean;
    /**
     * 深度模板纹理格式。
     * 不能从 `_depthStencilTextureRes` 反查：关闭深度时该资源为 null，
     * resize() 会因此抛异常（编辑器/后处理 RT 常见配置）。
     */
    private _depthStencilFormat: Nullable<GPUTextureFormat> = null;
    /** 仅深度 aspect 的采样视图缓存（`resize` / `destroy` 时失效） */
    private _depthOnlyView: Nullable<GPUTextureView> = null;
    /** 多采样深度的仅深度视图缓存（S4，`resize` / `destroy` 时失效） */
    private _depthMsaaView: Nullable<GPUTextureView> = null;
    private _multisampleTextureRes: Nullable<GPUTextureResource> = null;
    private _width: number;
    private _height: number;
    private _destroyed: boolean = false;
    private _texture: Nullable<BaseTexture>;

    constructor(config: RenderTargetConfig) {
        this._width = config.width;
        this._height = config.height;
        this._format = config.format ?? navigator.gpu!.getPreferredCanvasFormat();
        this._colorSpace = config.colorSpace ?? (
            this._format === TEXTURE_FORMAT.RGBA_16_FLOAT
                ? COLOR_SPACE.LINEAR_SRGB
                : COLOR_SPACE.SRGB
        );
        this._sampleCount = config.sampleCount ?? 1;
        this._depthEnabled = config.depthEnabled ?? true;
        this._depthTextureBinding = config.depthTextureBinding ?? true;

        this._texture = TextureManager.instance.createBaseTexture(this.id + '_texture', {
            width: this._width,
            height: this._height,
            format: this._format,
            colorSpace: this._colorSpace,
            usage: config.usage ?? (GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING),
            sampleCount: 1
        });

        if (this._sampleCount > 1) {
            const msTextureDesc: GPUTextureDescriptor = {
                size: [this._width, this._height],
                format: this._format,
                usage: GPUTextureUsage.RENDER_ATTACHMENT,
                sampleCount: this._sampleCount
            };
            this._multisampleTextureRes = GPUTexturePool.instance.get(msTextureDesc);
        };

        if (this._depthEnabled) {
            const depthStencilFormat = config.depthStencilFormat ?? TEXTURE_FORMAT.DEPTH_24_PLUS_STENCIL_18;
            this._depthStencilFormat = depthStencilFormat;
            try {
                const desc = {
                    size: [this._width, this._height],
                    format: depthStencilFormat,
                    usage: this._depthUsage(),
                    sampleCount: this._sampleCount
                };
                this._depthStencilTextureRes = GPUTexturePool.instance.get(desc);
            } catch (e) {
                console.warn('创建深度纹理失败:', e);
                this._depthStencilTextureRes = null;
            }
        }

    }

    public getColorAttachment(clearValue: GPUColor, loadOp: GPULoadOp, storeOp: GPUStoreOp): GPURenderPassColorAttachment {
        if (this._multisampleTextureRes) {
            return {
                view: this._multisampleTextureRes.getView()!,
                resolveTarget: this._texture!.getView()!,
                clearValue,
                loadOp,
                storeOp
            };
        }
        return {
            view: this._texture!.getView()!,
            clearValue,
            loadOp,
            storeOp
        };
    }

    public getDepthStencilAttachment(depthClearValue: number, stencilClearValue: number, depthLoadOp: GPULoadOp, depthStoreOp: GPUStoreOp, stencilLoadOp: GPULoadOp, stencilStoreOp: GPUStoreOp): GPURenderPassDepthStencilAttachment | undefined {
        if (!this._depthStencilTextureRes) return undefined;
        return {
            view: this._depthStencilTextureRes.getView()!,
            depthClearValue,
            depthLoadOp,
            depthStoreOp,
            stencilClearValue,
            stencilLoadOp,
            stencilStoreOp
        };
    }

    public resize(newWidth: number, newHeight: number): void {
        if (newWidth <= 0 || newHeight <= 0) return;
        if (this._width === newWidth && this._height === newHeight) return;

        this._width = newWidth;
        this._height = newHeight;
        const depthStencilFormat =
            this._depthStencilFormat ?? TEXTURE_FORMAT.DEPTH_24_PLUS_STENCIL_18;
        this._releaseTexturesToPool();

        this._texture?.resize(newWidth, newHeight);

        if (this._sampleCount > 1) {
            const msDesc = {
                size: [newWidth, newHeight],
                format: this._format,
                usage: GPUTextureUsage.RENDER_ATTACHMENT,
                sampleCount: this._sampleCount,
            };
            this._multisampleTextureRes = GPUTexturePool.instance.get(msDesc);
        }

        if (this._depthEnabled) {
            const depthDesc = {
                size: [newWidth, newHeight],
                format: depthStencilFormat,
                usage: this._depthUsage(),
                sampleCount: this._sampleCount,
            };
            this._depthStencilTextureRes = GPUTexturePool.instance.get(depthDesc);
        }

        this._destroyed = false;
    }

    private _releaseTexturesToPool(): void {
        if (this._depthStencilTextureRes) GPUTexturePool.instance.release(this._depthStencilTextureRes);
        if (this._multisampleTextureRes) GPUTexturePool.instance.release(this._multisampleTextureRes);

        this._depthStencilTextureRes = null;
        this._multisampleTextureRes = null;
        // 深度纹理已回收，采样视图随之失效
        this._depthOnlyView = null;
        this._depthMsaaView = null;
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        this._texture?.destroy();
        this._releaseTexturesToPool();
    }

    public get format(): GPUTextureFormat { return this._format; }

    public get colorSpace(): COLOR_SPACE { return this._colorSpace; }

    public get isHdr(): boolean { return this._format === TEXTURE_FORMAT.RGBA_16_FLOAT; }

    public get sampleCount(): number { return this._sampleCount; }

    public get depthEnabled(): boolean { return this._depthEnabled; }

    /** 深度纹理是否带 `TEXTURE_BINDING`（可被采样）。 */
    public get depthSampleable(): boolean {
        return this._depthEnabled && this._depthTextureBinding && !!this._depthStencilTextureRes;
    }

    /** 深度纹理的 usage（渲染附件；可采样时附带 `TEXTURE_BINDING`）。 */
    private _depthUsage(): GPUTextureUsageFlags {
        return this._depthTextureBinding
            ? GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
            : GPUTextureUsage.RENDER_ATTACHMENT;
    }


    /**
     * 深度/模板视图（**渲染附件**用，`aspect = 'all'`）。
     *
     * 注意：组合格式（`depth24plus-stencil8`）的 `'all'` 视图**不能**用于采样，
     * 采样请用 {@link depthTextureView}。
     */
    public get depthStencilView(): GPUTextureView | null {
        return this._depthStencilTextureRes?.getView() ?? null;
    }

    /**
     * 仅深度 aspect 的纹理视图（**采样**用，`aspect = 'depth-only'`）。
     *
     * 组合深度模板格式若用 `aspect='all'` 的视图绑定到 `sampleType: 'depth'`，
     * WebGPU 会报：
     * `Multiple aspects (Depth|Stencil) selected in [TextureView ...]`。
     *
     * 视图缓存在实例上，`resize` / `destroy` 时失效。
     */
    public get depthTextureView(): GPUTextureView | null {
        if (!this._depthStencilTextureRes) return null;
        // 没有 TEXTURE_BINDING 时不允许返回采样视图（否则 CreateBindGroup 会失败）
        if (!this._depthTextureBinding) return null;
        if (!this._depthOnlyView) {
            this._depthOnlyView = this._depthStencilTextureRes.getView({ aspect: 'depth-only' });
        }
        return this._depthOnlyView;
    }

    /**
     * **多采样**深度的仅深度视图（S4：MSAA 深度解析的输入）。
     *
     * 与 {@link depthTextureView} 的区别：
     * - `sampleCount > 1` 时才有意义（`sampleCount === 1` 返回 null）；
     * - 只能绑定为 `texture_depth_multisampled_2d` + `textureLoad(coord, sampleIndex)`，
     *   不能 `textureSample`（多采样纹理不支持采样/过滤）。
     *
     * 视图缓存在实例上，`resize` / `destroy` 时失效。
     */
    public get depthMultisampledView(): GPUTextureView | null {
        if (!this._depthStencilTextureRes) return null;
        if (this._sampleCount <= 1) return null;
        if (!this._depthTextureBinding) return null;
        if (!this._depthMsaaView) {
            this._depthMsaaView = this._depthStencilTextureRes.getView({ aspect: 'depth-only' });
        }
        return this._depthMsaaView;
    }

    /** 多采样深度视图是否可用（MSAA + 可采样）。 */
    public get depthMultisampledSampleable(): boolean {
        return this.depthSampleable && this._sampleCount > 1;
    }


    /** 深度/模板格式；未启用深度时为 null。 */
    public get depthStencilFormat(): GPUTextureFormat | null {
        return this._depthEnabled ? (this._depthStencilFormat ?? TEXTURE_FORMAT.DEPTH_24_PLUS_STENCIL_18) : null;
    }

    public get width(): number { return this._width; }

    public get height(): number { return this._height; }

    public get texture(): BaseTexture { return this._texture!; }

    public get isDestroyed(): boolean { return this._destroyed; }

    public set isDestroyed(value: boolean) { this._destroyed = value; }

}

/**
 * 判断值是否为 {@link RenderTarget} 实例。
 * @param value 待判定值
 * @returns 若为渲染目标实例返回 `true`
 * @group 引擎
 */
export function isRenderTarget(value: unknown): value is RenderTarget {
    return value instanceof RenderTarget;
}