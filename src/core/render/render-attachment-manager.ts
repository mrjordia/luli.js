import { TEXTURE_FORMAT } from "../../constant";
import { Renderer } from "../renderer";
import { GPUTextureResource } from "../resource/gpu-texture-resource";
import { ResourceManager } from "../resource/resource-manager";

/**
 * 渲染附件管理器：按尺寸 / sampleCount 构建并在尺寸变化时重建颜色 / 深度附件。
 * @group 渲染管
 */
export class RenderAttachmentManager {
    private _depthStencilTextureRes: GPUTextureResource | null = null;
    private _msaaTextureRes: GPUTextureResource | null = null;
    private _sampleCount: number = 1;
    private _renderer: Renderer;

    constructor(renderer: Renderer) {
        this._renderer = renderer;
        this._sampleCount = renderer.antialias ? 4 : 1;
    }

    public rebuild(width: number, height: number): void {
        this.destroy();
        this._initDepth(width, height);
        this._initMSAA(width, height);
    }

    private _initDepth(width: number, height: number): void {
        if (!this._renderer.depthEnabled) return;

        const desc: GPUTextureDescriptor = {
            size: [width, height],
            format: TEXTURE_FORMAT.DEPTH_24_PLUS_STENCIL_18,
            usage: GPUTextureUsage.RENDER_ATTACHMENT,
            sampleCount: this._sampleCount
        };

        try {
            this._depthStencilTextureRes = new GPUTextureResource(desc);
        } catch (e) {
            console.warn("创建MSAA深度纹理失败，降级为无抗锯齿", e);
            this._sampleCount = desc.sampleCount = 1;
            this._depthStencilTextureRes = new GPUTextureResource(desc);
        }
    }

    private _initMSAA(width: number, height: number): void {
        if (this._sampleCount <= 1) return;
        const desc: GPUTextureDescriptor = {
            size: [width, height],
            format: this._renderer.format!,
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
            sampleCount: this._sampleCount
        };
        this._msaaTextureRes = new GPUTextureResource(desc);
    }

    public get depthStencilTextureResource(): GPUTextureResource {
        return this._depthStencilTextureRes!;
    }

    public get msaaTextureResource(): GPUTextureResource {
        return this._msaaTextureRes!;
    }

    public get sampleCount(): number {
        return this._sampleCount;
    }

    public destroy(): void {
        if (this._depthStencilTextureRes) {
            ResourceManager.instance.release(this._depthStencilTextureRes);
            this._depthStencilTextureRes = null;
        }
        if (this._msaaTextureRes) {
            ResourceManager.instance.release(this._msaaTextureRes);
            this._msaaTextureRes = null;
        }
    }
}