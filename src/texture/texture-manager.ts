import { ImageTexture } from "./image-texture";
import { SolidTexture } from "./solid-texture";
import { SAMPLE_TYPE, SOLID_TEXTURE_TYPE, STORAGE_ACCESS, TEXTURE_FILTER_MODE, TEXTURE_FORMAT, TEXTURE_WRAP_MODE, VIEW_DIMENSION } from "../constant";
import { CanvasTexture } from "./canvas-texture";
import { getGPUDevice } from '../core/gpu-device-provider';
import { AbstractTexture } from "./abstract-texture";
import { VideoTexture } from "./video-texture";
import { BaseTexture, BaseTextureOptions } from "./base-texture";
import { SolidCubeTexture } from "./solid-cube-texture";

import type { TextureCreateOptions } from './texture-options';
export type { TextureCreateOptions } from './texture-options';
export { isPowerOfTwo, calcMaxMipLevel } from './texture-options';

/**
 * @internal
 * 纹理创建工具与默认纹理缓存。
 * 用户入口为 AssetSystem / ImageLoader / VideoLoader；本类不再从根入口导出。
 * @group 纹理
 */
export class TextureManager {
    private static _instance: TextureManager;
    private readonly _imageCache = new Map<string, ImageTexture>();
    private readonly _allTextures = new Set<AbstractTexture<TextureCreateOptions>>();
    private readonly _solidTexCache = new Map<SOLID_TEXTURE_TYPE, SolidTexture>();
    /** mip 降采样计算管线（线性）。 */
    public mipComputePipeline: GPUComputePipeline | null = null;
    /** mip 降采样 BindGroup 布局（线性）。 */
    public mipBindGroupLayout: GPUBindGroupLayout | null = null;
    /** mip 降采样计算管线（sRGB 感知）。 */
    public mipComputePipelineSrgb: GPUComputePipeline | null = null;
    /** mip 降采样 BindGroup 布局（sRGB 感知）。 */
    public mipBindGroupLayoutSrgb: GPUBindGroupLayout | null = null;
    private readonly _mipShaderCode = `
        @workgroup_size(8, 8)
        @compute fn mipDownsample(@builtin(global_invocation_id) id: vec3<u32>) {
            let base = 2 * id.xy;
            let c0 = textureLoad(srcTex, base + vec2u(0,0), 0);
            let c1 = textureLoad(srcTex, base + vec2u(0,1), 0);
            let c2 = textureLoad(srcTex, base + vec2u(1,0), 0);
            let c3 = textureLoad(srcTex, base + vec2u(1,1), 0);
            let avg = (c0 + c1 + c2 + c3) * 0.25;
            textureStore(dstTex, id.xy, avg);
        }
        @group(0) @binding(0) var srcTex: texture_2d<f32>;
        @group(0) @binding(1) var dstTex: texture_storage_2d<rgba8unorm, write>;
    `;
    /**
     * sRGB-aware Mip：先在 sRGB 解码后的线性空间平均，再编码回 sRGB。
     */
    private readonly _mipShaderCodeSrgb = `
        fn srgbToLinear(c: f32) -> f32 {
            let x = clamp(c, 0.0, 1.0);
            return select(x / 12.92, pow((x + 0.055) / 1.055, 2.4), x > 0.04045);
        }
        fn linearToSrgb(c: f32) -> f32 {
            let x = clamp(c, 0.0, 1.0);
            return select(x * 12.92, 1.055 * pow(x, 1.0 / 2.4) - 0.055, x > 0.0031308);
        }
        fn decode4(c: vec4f) -> vec4f {
            return vec4f(srgbToLinear(c.r), srgbToLinear(c.g), srgbToLinear(c.b), c.a);
        }
        fn encode4(c: vec4f) -> vec4f {
            return vec4f(linearToSrgb(c.r), linearToSrgb(c.g), linearToSrgb(c.b), c.a);
        }
        @workgroup_size(8, 8)
        @compute fn mipDownsample(@builtin(global_invocation_id) id: vec3<u32>) {
            let base = 2 * id.xy;
            let c0 = decode4(textureLoad(srcTex, base + vec2u(0,0), 0));
            let c1 = decode4(textureLoad(srcTex, base + vec2u(0,1), 0));
            let c2 = decode4(textureLoad(srcTex, base + vec2u(1,0), 0));
            let c3 = decode4(textureLoad(srcTex, base + vec2u(1,1), 0));
            let avg = (c0 + c1 + c2 + c3) * 0.25;
            textureStore(dstTex, id.xy, encode4(avg));
        }
        @group(0) @binding(0) var srcTex: texture_2d<f32>;
        @group(0) @binding(1) var dstTex: texture_storage_2d<rgba8unorm, write>;
    `;

    /** 单例（懒创建）。 */
    public static get instance(): TextureManager {
        if (!TextureManager._instance) {
            TextureManager._instance = new TextureManager();
        }
        return TextureManager._instance;
    }

    private constructor() { }

    /** 初始化（惰性创建）mip 降采样计算管线与布局（线性 + sRGB 两套）。 */
    public initMipComputePipeline(): void {
        const device = getGPUDevice();

        const createPipeline = (code: string): {
            layout: GPUBindGroupLayout;
            pipeline: GPUComputePipeline;
        } => {
            const layout = device.createBindGroupLayout({
                entries: [
                    {
                        binding: 0,
                        visibility: GPUShaderStage.COMPUTE,
                        texture: { sampleType: SAMPLE_TYPE.FLOAT, viewDimension: VIEW_DIMENSION.TWO_D }
                    },
                    {
                        binding: 1,
                        visibility: GPUShaderStage.COMPUTE,
                        storageTexture: { format: TEXTURE_FORMAT.RGBA_8_UNORM, access: STORAGE_ACCESS.WRITE_ONLY, viewDimension: VIEW_DIMENSION.TWO_D }
                    }
                ]
            });
            const pipeLayout = device.createPipelineLayout({
                bindGroupLayouts: [layout]
            });
            const shaderModule = device.createShaderModule({ code });
            const pipeline = device.createComputePipeline({
                layout: pipeLayout,
                compute: { module: shaderModule, entryPoint: "mipDownsample" }
            });
            return { layout, pipeline };
        };

        if (!this.mipComputePipeline || !this.mipBindGroupLayout) {
            const linear = createPipeline(this._mipShaderCode);
            this.mipBindGroupLayout = linear.layout;
            this.mipComputePipeline = linear.pipeline;
        }
        if (!this.mipComputePipelineSrgb || !this.mipBindGroupLayoutSrgb) {
            const srgb = createPipeline(this._mipShaderCodeSrgb);
            this.mipBindGroupLayoutSrgb = srgb.layout;
            this.mipComputePipelineSrgb = srgb.pipeline;
        }
    }

    /** 获取缓存的白色 1×1 纹理（缺省贴图兜底）。 */
    public getWhiteTexture(): SolidTexture {
        const typ = SOLID_TEXTURE_TYPE.WHITE;
        if (this._solidTexCache.has(typ)) return this._solidTexCache.get(typ)!;
        const tex = SolidTexture.create(typ);
        this._solidTexCache.set(typ, tex);
        this._allTextures.add(tex);
        return tex;
    }
    /** 获取缓存的品红 1×1 纹理（错误/缺失贴图兜底）。 */
    public getMagentaTexture(): SolidTexture {
        const typ = SOLID_TEXTURE_TYPE.MAGENTA;
        if (this._solidTexCache.has(typ)) return this._solidTexCache.get(typ)!;
        const tex = SolidTexture.create(typ);
        this._solidTexCache.set(typ, tex);
        this._allTextures.add(tex);
        return tex;
    }
    /** 获取缓存的默认法线纹理（0.5,0.5,1）。 */
    public getDefaultNormalTexture(): SolidTexture {
        const typ = SOLID_TEXTURE_TYPE.NORMAL_DEFAULT;
        if (this._solidTexCache.has(typ)) return this._solidTexCache.get(typ)!;
        const tex = SolidTexture.create(typ);
        this._solidTexCache.set(typ, tex);
        this._allTextures.add(tex);
        return tex;
    }

    /** 获取黑色纯色 cube 纹理（环境兜底）。 */
    public getEmptyCubeTexture(): SolidCubeTexture {
        const tex = SolidCubeTexture.createBlackCube();
        this._allTextures.add(tex);
        return tex;
    }

    /** @deprecated 使用 ImageLoader.instance.load()，并交由 AssetStore 管理缓存 */
    public async loadImageTexture(
        name: string,
        url: string,
        opt?: Partial<TextureCreateOptions>,
        cacheKey: string = `${url}|${opt?.colorSpace ?? ''}`
    ): Promise<ImageTexture> {
        if (this._imageCache.has(cacheKey)) {
            const cacheTex = this._imageCache.get(cacheKey)!;
            cacheTex.incRef();
            return cacheTex;
        }
        const tex = await ImageTexture.load(name, url, opt);
        this._imageCache.set(cacheKey, tex);
        this._allTextures.add(tex);
        tex.incRef();
        return tex;
    }

    /**
     * 从内嵌字节（GLB bufferView / data URI）加载图片纹理。
     * cacheKey 用于区分同一图片在不同 sampler 下的纹理实例。
     * @deprecated 使用 ImageLoader.instance.load() 的 data 源
     */
    public async loadImageTextureFromData(
        name: string,
        data: Uint8Array,
        mimeType: string | null,
        opt?: Partial<TextureCreateOptions>,
        cacheKey: string = `${name}|${opt?.colorSpace ?? ''}`
    ): Promise<ImageTexture> {
        if (this._imageCache.has(cacheKey)) {
            const cacheTex = this._imageCache.get(cacheKey)!;
            cacheTex.incRef();
            return cacheTex;
        }

        try {
            const buffer = data.buffer.slice(
                data.byteOffset,
                data.byteOffset + data.byteLength
            ) as ArrayBuffer;
            const blob = new Blob([buffer], {
                type: mimeType ?? 'application/octet-stream',
            });
            const bitmap = await createImageBitmap(blob);
            const tex = ImageTexture.createFromBitmap(name, cacheKey, bitmap, opt);
            this._imageCache.set(cacheKey, tex);
            this._allTextures.add(tex);
            tex.incRef();
            return tex;
        } catch (err) {
            console.warn(`内嵌图片创建失败: ${name}，使用品红兜底纹理`, err);
            return this.getMagentaTexture() as unknown as ImageTexture;
        }
    }

    /** @deprecated 使用 VideoLoader.instance.load()，它会管理媒体元素与帧回调 */
    public async loadVideoTexture(name: string, videoUrl: string, partialOpt?: Partial<TextureCreateOptions & { autoUpdate?: boolean; muted?: boolean; loop?: boolean }>): Promise<VideoTexture> {
        const { autoUpdate = true, muted = true, loop = false, ...texOpt } = partialOpt ?? {};

        const video = document.createElement("video");
        video.crossOrigin = "anonymous";
        video.muted = muted;
        video.loop = loop;
        video.preload = "auto";
        video.src = videoUrl;

        await new Promise((resolve, reject) => {
            video.addEventListener("loadedmetadata", resolve);
            video.addEventListener("error", reject);
        });

        video.play().catch(err => console.warn("视频自动播放受限", err));

        const tex = VideoTexture.create(name, video, autoUpdate, texOpt);
        this._allTextures.add(tex);
        tex.incRef();
        return tex;
    }

    /**
     * 创建基础（可写 / 渲染附件）纹理并登记管理。
     * @param name 名称
     * @param opt 纹理选项
     * @returns 基础纹理
     */
    public createBaseTexture(name: string, opt: Partial<BaseTextureOptions>): BaseTexture {
        const tex = BaseTexture.create(name, opt);
        this._allTextures.add(tex);
        return tex;
    }

    /**
     * 创建画布纹理并登记管理。
     * @param name 名称
     * @param canvas 画布源
     * @param opt 纹理选项
     * @returns 画布纹理
     */
    public createCanvasTexture(name: string, canvas: HTMLCanvasElement | OffscreenCanvas, opt?: Partial<TextureCreateOptions>): CanvasTexture {
        const tex = CanvasTexture.create(name, canvas, opt);
        this._allTextures.add(tex);
        return tex;
    }

    /** 设备丢失：仅重置与新设备相关的计算管线，不销毁缓存中的纹理对象。 */
    public onDeviceLost(): void {
        this.mipComputePipeline = null;
        this.mipBindGroupLayout = null;
        this.mipComputePipelineSrgb = null;
        this.mipBindGroupLayoutSrgb = null;
    }

    /** 释放与新设备相关的计算管线（等价于 `onDeviceLost`）。 */
    public release(): void {
        this.onDeviceLost();
    }

    /** 销毁并清空全部缓存纹理与 mip 管线。 */
    public destroy(): void {
        this._allTextures.forEach(tex => tex.destroy());
        this._allTextures.clear();
        this._imageCache.clear();
        this._solidTexCache.clear();
        this.mipComputePipeline = null;
        this.mipBindGroupLayout = null;
        this.mipComputePipelineSrgb = null;
        this.mipBindGroupLayoutSrgb = null;
    }
}