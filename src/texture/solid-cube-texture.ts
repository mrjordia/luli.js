import { AbstractCubeTexture, AbstractCubeTextureOptions } from "./abstract-cube-texture";
import { GPUTextureResource } from "../core/resource/gpu-texture-resource";
import { GPUTexturePool } from "../core/render/gpu-texture-pool";
import { TEXTURE_FILTER_MODE, TEXTURE_FORMAT, TEXTURE_WRAP_MODE } from "../constant";

/**
 * 纯色立方体贴图选项。
 * @group 纹理
 */
export interface SolidCubeTextureOptions extends AbstractCubeTextureOptions {
    pixelData: Uint8Array; // 6个面，每个面rgba，总长度= faceSize*faceSize*4*6
}

/**
 * 纯色立方体贴图（用于占位 / 环境兜底）。
 * @group 纹理
 */
export class SolidCubeTexture extends AbstractCubeTexture<SolidCubeTextureOptions> {

    constructor(name: string, opt: SolidCubeTextureOptions) {
        super(name, "", opt);
    }

    public generateTextureResource(options: SolidCubeTextureOptions): GPUTextureResource {
        const texRes = GPUTexturePool.instance.get(this.descriptor);
        const { pixelData, faceSize } = options;
        texRes.write(
            pixelData as GPUAllowSharedBufferSource,
            { bytesPerRow: Math.trunc(faceSize * 4), rowsPerImage: Math.trunc(faceSize) },
            { width: faceSize, height: faceSize, depthOrArrayLayers: 6 }
        );
        return texRes;
    }

    /** 创建1x1全黑占位Cube（用于bindGroup占位） */
    public static createBlackCube(): SolidCubeTexture {
        const opt: SolidCubeTextureOptions = {
            width: 1,
            height: 1,
            faceSize: 1,
            format: TEXTURE_FORMAT.RGBA_8_UNORM,
            generateMipmap: false,
            minFilter: TEXTURE_FILTER_MODE.LINEAR,
            magFilter: TEXTURE_FILTER_MODE.LINEAR,
            mipFilter: TEXTURE_FILTER_MODE.NEAREST,
            wrapU: TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            wrapV: TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            anisotropy: 0,
            sampleCount: 1,
            // 1x1 *6面，每面黑色 [0,0,0,255]
            pixelData: new Uint8Array([
                0, 0, 0, 255,
                0, 0, 0, 255,
                0, 0, 0, 255,
                0, 0, 0, 255,
                0, 0, 0, 255,
                0, 0, 0, 255,
            ]),
            uvOffset: [0, 0],
            uvScale: [1, 1],
            uvRotation: 0,
        };
        const inst = new SolidCubeTexture("solid_cube_black", opt);
        return inst;
    }

    public recreate(): void {
        if (this.destroyed) return;
        this.texRes = this.generateTextureResource({ ...this.options });
        this.markRecreated();
    }

    // 全局占位纹理，永久缓存，不释放
    public destroy(): void { }
}