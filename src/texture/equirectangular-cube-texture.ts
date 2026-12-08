import { AbstractCubeTexture, AbstractCubeTextureOptions } from "./abstract-cube-texture";
import { GPUTextureResource } from "../core/resource/gpu-texture-resource";
import { CUBE_FACE, CUBE_FACE_COUNT, TEXTURE_FILTER_MODE, TEXTURE_FORMAT, TEXTURE_WRAP_MODE } from "../constant";
import { GPUTexturePool } from "../core/render/gpu-texture-pool";

/**
 * 等距柱状（equirectangular）转立方体贴图选项。
 * @group 纹理
 */
export interface EquirectangularCubeTextureOptions extends AbstractCubeTextureOptions {
    source: HTMLImageElement | ImageBitmap;
}

/**
 * 把等距柱状（equirectangular）HDR 图像转换为立方体贴图。
 *
 * @remarks
 * 常用于生成环境 cube（IBL）与天空盒，或作为 PMREM 预过滤的源。
 * @group 纹理
 */
export class EquirectangularCubeTexture extends AbstractCubeTexture<EquirectangularCubeTextureOptions> {

    constructor(name: string, url: string, opt: EquirectangularCubeTextureOptions) {
        super(name, url, opt);
    }

    public generateTextureResource(options: EquirectangularCubeTextureOptions): GPUTextureResource {
        const texRes = GPUTexturePool.instance.get(this.descriptor);
        const { source } = options;
        this._uploadEquirectangularToCube(texRes, source, options.faceSize);
        return texRes;
    }

    private _uploadEquirectangularToCube(
        texRes: GPUTextureResource,
        source: HTMLImageElement | ImageBitmap,
        faceSize: number
    ): void {
        const srcW = source.width;
        const srcH = source.height;
        if (Math.abs(srcW / srcH - 2.0) > 0.01) {
            console.error(`EquirectangularCubeTexture:源图片必须2:1全景图 w:${srcW} h:${srcH}`);
            return;
        }
        const canvas = document.createElement("canvas");
        canvas.width = srcW;
        canvas.height = srcH;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(source, 0, 0);
        const srcImageData = ctx.getImageData(0, 0, srcW, srcH);
        const srcData = srcImageData.data;

        for (let faceIdx = 0; faceIdx < CUBE_FACE_COUNT; faceIdx++) {
            const facePixels = new Uint8Array(faceSize * faceSize * 4);
            for (let y = 0; y < faceSize; y++) {
                for (let x = 0; x < faceSize; x++) {
                    const u = (x + 0.5) / faceSize * 2.0 - 1.0;
                    const v = 1.0 - ((y + 0.5) / faceSize) * 2.0;
                    const dir = this._cubeFaceToDirection(faceIdx as CUBE_FACE, u, v);
                    const equiUV = this._directionToEquirectUV(dir);

                    const srcX = Math.floor(equiUV.x * srcW) % srcW;
                    const srcY = Math.floor(equiUV.y * srcH) % srcH;
                    const srcPixelIdx = (srcY * srcW + srcX) * 4;
                    const dstPixelIdx = (y * faceSize + x) * 4;

                    facePixels[dstPixelIdx + 0] = srcData[srcPixelIdx + 0];
                    facePixels[dstPixelIdx + 1] = srcData[srcPixelIdx + 1];
                    facePixels[dstPixelIdx + 2] = srcData[srcPixelIdx + 2];
                    facePixels[dstPixelIdx + 3] = srcData[srcPixelIdx + 3];
                }
            }
            texRes.write(
                facePixels.buffer,
                { bytesPerRow: faceSize * 4, rowsPerImage: faceSize },
                { width: faceSize, height: faceSize, depthOrArrayLayers: 1 },
                [0, 0, faceIdx],
                0
            );
        }
    }

    public static async load(
        name: string,
        url: string,
        partialOpt?: Partial<EquirectangularCubeTextureOptions>
    ): Promise<EquirectangularCubeTexture> {
        const defaultOpt: EquirectangularCubeTextureOptions = {
            width: 1,
            height: 1,
            faceSize: 512,
            format: TEXTURE_FORMAT.RGBA_8_UNORM,
            generateMipmap: true,
            minFilter: TEXTURE_FILTER_MODE.LINEAR,
            magFilter: TEXTURE_FILTER_MODE.LINEAR,
            mipFilter: TEXTURE_FILTER_MODE.NEAREST,
            wrapU: TEXTURE_WRAP_MODE.REPEAT,
            wrapV: TEXTURE_WRAP_MODE.REPEAT,
            anisotropy: 0,
            sampleCount: 1,
            source: null!,
            uvOffset: [0, 0],
            uvScale: [1, 1],
            uvRotation: 0,
        };
        const opt = { ...defaultOpt, ...partialOpt };

        const res = await fetch(url);
        const blob = await res.blob();
        const bitmap = await createImageBitmap(blob);
        opt.source = bitmap;

        const tex = new EquirectangularCubeTexture(name, url, opt);
        tex.incRef();
        bitmap.close();
        if (opt.generateMipmap) {
            tex.generateMipmap();
        }
        return tex;
    }

    public async recreate(): Promise<void> {
        if (this.destroyed || !this.sourcePath) return;

        const response = await fetch(this.sourcePath);
        if (!response.ok) {
            throw new Error(`[EquirectangularCubeTexture] 重建加载失败: ${response.status}`);
        }
        const bitmap = await createImageBitmap(await response.blob());
        try {
            this.options.source = bitmap;
            this.texRes = this.generateTextureResource({ ...this.options });
            if (this.options.generateMipmap) {
                this.generateMipmap();
            }
            this.markRecreated();
        } finally {
            bitmap.close();
        }
    }

    public destroy(): void {
        if (this.destroyed) return;
        GPUTexturePool.instance.release(this.texRes);
        this.finalizeDestroy();
    }
}