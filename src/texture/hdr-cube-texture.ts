import { AbstractCubeTexture, AbstractCubeTextureOptions } from './abstract-cube-texture';
import { GPUTextureResource } from '../core/resource/gpu-texture-resource';
import { GPUTexturePool } from '../core/render/gpu-texture-pool';
import { encodeFloat16Array } from './float16';
import {
    CUBE_FACE_COUNT,
    TEXTURE_FILTER_MODE,
    TEXTURE_FORMAT,
    TEXTURE_WRAP_MODE,
    VIEW_DIMENSION,
} from '../constant';
import { COLOR_SPACE } from '../color/color-space';
import { ASSET_TYPE } from '../asset/asset-types';
import type { Asset } from '../asset/asset-types';

export interface HdrCubeTextureOptions extends AbstractCubeTextureOptions {
    /** `faces[mip][face]`，每层 RGBA 线性 float，尺寸 `faceSize >> mip` */
    faces: Float32Array[][];
}

/**
 * HDR 立方体贴图（ADR-0003 Phase 2）：承载 PMREM 预过滤结果。
 *
 * - 格式默认 `rgba16float`（可过滤、显存友好），可选 `rgba32float`；
 * - mip 数**由数据决定**（`faces.length`），因为 PMREM 的 mip 是 GGX 预过滤而不是普通降采样；
 * - 因此**禁用** `generateMipmap()`（普通盒式 mip 会覆盖预过滤结果）。
 */
export class HdrCubeTexture extends AbstractCubeTexture<HdrCubeTextureOptions> implements Asset {
    public assetKey = '';
    public readonly assetType = ASSET_TYPE.HDR;

    constructor(
        name: string,
        key: string,
        faces: Float32Array[][],
        faceSize: number,
        partial?: Partial<AbstractCubeTextureOptions>
    ) {
        super(name, key, {
            faces,
            faceSize,
            width: faceSize,
            height: faceSize,
            format: partial?.format ?? TEXTURE_FORMAT.RGBA_16_FLOAT,
            colorSpace: COLOR_SPACE.LINEAR_SRGB,
            minFilter: partial?.minFilter ?? TEXTURE_FILTER_MODE.LINEAR,
            magFilter: partial?.magFilter ?? TEXTURE_FILTER_MODE.LINEAR,
            mipFilter: partial?.mipFilter ?? TEXTURE_FILTER_MODE.LINEAR,
            wrapU: partial?.wrapU ?? TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            wrapV: partial?.wrapV ?? TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            generateMipmap: false,
            anisotropy: partial?.anisotropy ?? 0,
            sampleCount: 1,
            uvOffset: partial?.uvOffset ?? [0, 0],
            uvScale: partial?.uvScale ?? [1, 1],
            uvRotation: partial?.uvRotation ?? 0,
        });
        this.assetKey = key;
    }

    /** mip 级数（= 预过滤链长度）。 */
    public get mipCount(): number {
        return Math.max(1, this.options.faces.length);
    }

    protected setDescriptor(options: HdrCubeTextureOptions): GPUTextureDescriptor {
        // mip 数由预过滤数据决定，而不是「完整 mip 链」
        this._mipLevelCount = Math.max(1, options.faces.length);
        return {
            size: [options.faceSize, options.faceSize, CUBE_FACE_COUNT],
            format: options.format,
            dimension: VIEW_DIMENSION.TWO_D,
            mipLevelCount: this._mipLevelCount,
            sampleCount: 1,
            usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
        };
    }

    public generateTextureResource(options: HdrCubeTextureOptions): GPUTextureResource {
        validateFaces(options);
        const texRes = GPUTexturePool.instance.get(this.descriptor);
        uploadCubeMips(texRes, options);
        return texRes;
    }

    /** PMREM 的 mip 已经是预过滤结果，普通降采样会破坏它。 */
    public generateMipmap(): void {
        console.warn('[HdrCubeTexture] 预过滤 mip 链已存在，忽略 generateMipmap()');
    }

    public recreate(): void {
        if (this.destroyed) return;
        this.texRes = this.generateTextureResource(this.options);
        this.markRecreated();
    }

    public destroy(): void {
        if (this.destroyed) return;
        GPUTexturePool.instance.release(this.texRes);
        this.finalizeDestroy();
    }
}

/** 校验 mip / face / 数据长度是否自洽（提前暴露构建错误，而不是让 GPU 读越界）。 */
export function validateFaces(options: HdrCubeTextureOptions): void {
    const { faces, faceSize } = options;
    if (faces.length === 0) {
        throw new Error('[HdrCubeTexture] faces 为空');
    }
    for (let mip = 0; mip < faces.length; mip++) {
        const dim = Math.max(1, Math.floor(faceSize / (1 << mip)));
        if (faces[mip].length !== CUBE_FACE_COUNT) {
            throw new Error(
                `[HdrCubeTexture] mip${mip} 应有 ${CUBE_FACE_COUNT} 个面，实际 ${faces[mip].length}`
            );
        }
        for (let face = 0; face < CUBE_FACE_COUNT; face++) {
            const expected = dim * dim * 4;
            if (faces[mip][face].length !== expected) {
                throw new Error(
                    `[HdrCubeTexture] mip${mip}/face${face} 数据长度应为 ${expected}，实际 ${faces[mip][face].length}`
                );
            }
        }
    }
}

/** 逐 mip / 逐面上传（cube 的 face 通过 `origin.z` 指定）。 */
export function uploadCubeMips(texRes: GPUTextureResource, options: HdrCubeTextureOptions): void {
    const is32 = options.format === TEXTURE_FORMAT.RGBA_32_FLOAT;
    const bytesPerPixel = is32 ? 16 : 8;

    for (let mip = 0; mip < options.faces.length; mip++) {
        const dim = Math.max(1, Math.floor(options.faceSize / (1 << mip)));
        for (let face = 0; face < CUBE_FACE_COUNT; face++) {
            const src = options.faces[mip][face];
            const payload = is32 ? src : encodeFloat16Array(src);
            texRes.write(
                payload as unknown as GPUAllowSharedBufferSource,
                { bytesPerRow: dim * bytesPerPixel, rowsPerImage: dim },
                { width: dim, height: dim, depthOrArrayLayers: 1 },
                [0, 0, face],
                mip
            );
        }
    }
}
