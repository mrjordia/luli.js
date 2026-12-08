import { GPUTextureResource } from "../core/resource/gpu-texture-resource";
import { GPUTexturePool } from "../core/render/gpu-texture-pool";
import { AbstractTexture } from "./abstract-texture";
import { TextureCreateOptions, calcMaxMipLevel, isPowerOfTwo } from "./texture-options";
import { TEXTURE_FILTER_MODE, TEXTURE_FORMAT, TEXTURE_WRAP_MODE } from "../constant";
import { COLOR_SPACE } from '../color/color-space';

/**
 * 基础纹理选项。
 * @group 纹理
 */
export interface BaseTextureOptions extends TextureCreateOptions {
    usage?: GPUTextureUsage | number
}

/**
 * 基础纹理（渲染附件 / 普通 2D 纹理的通用实现）。
 * @group 纹理
 */
export class BaseTexture extends AbstractTexture<BaseTextureOptions> {

    constructor(name: string, opt: BaseTextureOptions) {
        super(name, "base", opt);
    }

    public get usage(): GPUTextureUsage | number {
        return this.options.usage!;
    }

    protected setDescriptor(options: BaseTextureOptions): GPUTextureDescriptor {
        const w = options.width;
        const h = options.height;
        let mipCount = 1;
        let usage = options.usage ?? (GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT);
        if (options.generateMipmap && isPowerOfTwo(w) && isPowerOfTwo(h)) {
            mipCount = calcMaxMipLevel(w, h);
            (usage as number) |= GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT;
        } else {
            options.generateMipmap = false;
        }
        options.usage = usage;
        return {
            size: [w, h],
            format: options.format,
            usage,
            sampleCount: options.sampleCount ?? 1,
            mipLevelCount: mipCount
        } as GPUTextureDescriptor;
    }

    protected generateTextureResource(options: BaseTextureOptions): GPUTextureResource {
        const texRes = GPUTexturePool.instance.get(this.descriptor);
        return texRes;
    }

    public resize(width: number, height: number): void {
        super.resize(width, height);
        this.releaseTextureResource();
        this.texRes = GPUTexturePool.instance.get(this.descriptor);
    }

    // 静态创建
    public static create(name: string, options: Partial<BaseTextureOptions>): BaseTexture {
        const defaultOpt: TextureCreateOptions = {
            width: options.width ?? 512,
            height: options.height ?? 512,
            format: TEXTURE_FORMAT.RGBA_8_UNORM,
            colorSpace: COLOR_SPACE.LINEAR_SRGB,
            minFilter: TEXTURE_FILTER_MODE.LINEAR,
            magFilter: TEXTURE_FILTER_MODE.LINEAR,
            mipFilter: TEXTURE_FILTER_MODE.NEAREST,
            wrapU: TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            wrapV: TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            generateMipmap: false,
            anisotropy: 0,
            sampleCount: 1,
            uvOffset: [0, 0],
            uvScale: [1, 1],
            uvRotation: 0,
        };
        const opt = { ...defaultOpt, ...options };
        const tex = new BaseTexture(name, opt);
        tex.incRef();
        if (opt.generateMipmap) {
            tex.generateMipmap();
        }
        return tex;
    }

    public releaseTextureResource(): void {
        if (this.destroyed) return;
        GPUTexturePool.instance.release(this.texRes);
    }

    public recreate(): void {
        if (this.destroyed) return;
        this.texRes = this.generateTextureResource({ ...this.options });
        this.markRecreated();
    }

    public destroy(): void {
        if (this.destroyed) return;
        this.releaseTextureResource();
        this.finalizeDestroy();
    }
}