import { GPUTextureResource } from "../core/resource/gpu-texture-resource";
import { GPUTexturePool } from "../core/render/gpu-texture-pool";
import { AbstractTexture } from "./abstract-texture";
import { TextureCreateOptions } from "./texture-options";
import { SOLID_TEXTURE_TYPE, TEXTURE_FILTER_MODE, TEXTURE_FORMAT, TEXTURE_WRAP_MODE } from "../constant";
import { COLOR_SPACE } from '../color/color-space';

/**
 * 纯色纹理选项。
 * @group 纹理
 */
export interface SolidTextureOptions extends TextureCreateOptions {
    pixelData: Uint8Array
}

/**
 * 纯色纹理（1×1 占位，如白 / 品红 / 默认法线）。
 * @group 纹理
 */
export class SolidTexture extends AbstractTexture<SolidTextureOptions> {
    public readonly solidType: SOLID_TEXTURE_TYPE;

    constructor(type: SOLID_TEXTURE_TYPE, opt: TextureCreateOptions, pixelData: Uint8Array) {
        super(`SolidTex_${type}`, "", { ...opt, pixelData });
        this.solidType = type;
    }

    protected setDescriptor(options: SolidTextureOptions): GPUTextureDescriptor {
        // 纯色1x1纹理强制关闭Mip
        options.generateMipmap = false;
        return {
            size: [1, 1],
            format: options.format,
            usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
            sampleCount: options.sampleCount ?? 1,
            mipLevelCount: 1
        } as GPUTextureDescriptor;
    }

    protected generateTextureResource(options: SolidTextureOptions): GPUTextureResource {
        const texRes = GPUTexturePool.instance.get(this.descriptor);
        texRes.write(
            options.pixelData as GPUAllowSharedBufferSource,
            { bytesPerRow: 4 },
            [1, 1]
        );
        return texRes;
    }

    public resize(width: number, height: number): void {
    }

    public static create(type: SOLID_TEXTURE_TYPE): SolidTexture {
        const opt: TextureCreateOptions = {
            width: 1,
            height: 1,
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
        let pixels: Uint8Array;
        switch (type) {
            case SOLID_TEXTURE_TYPE.WHITE:
                pixels = new Uint8Array([255, 255, 255, 255]);
                break;
            case SOLID_TEXTURE_TYPE.MAGENTA:
                pixels = new Uint8Array([255, 0, 255, 255]);
                break;
            case SOLID_TEXTURE_TYPE.NORMAL_DEFAULT:
                pixels = new Uint8Array([128, 128, 255, 255]);
                break;
        }
        const inst = new SolidTexture(type, opt, pixels);
        return inst;
    }

    public recreate(): void {
        if (this.destroyed) return;
        this.texRes = this.generateTextureResource({ ...this.options });
        this.markRecreated();
    }

    // 全局纯色纹理永久缓存，不释放
    public destroy(): void { }
}