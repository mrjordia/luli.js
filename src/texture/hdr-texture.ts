import { GPUTextureResource } from '../core/resource/gpu-texture-resource';
import { GPUTexturePool } from '../core/render/gpu-texture-pool';
import { AbstractTexture } from './abstract-texture';
import { TextureCreateOptions } from './texture-options';
import { encodeFloat16Array } from './float16';
import { TEXTURE_FILTER_MODE, TEXTURE_FORMAT, TEXTURE_WRAP_MODE } from '../constant';
import { COLOR_SPACE } from '../color/color-space';
import { ASSET_TYPE } from '../asset/asset-types';
import type { Asset } from '../asset/asset-types';

/**
 * HDR 纹理选项（`.hdr` / RGBE，解码为线性 float，默认上传为 `rgba16float`）。
 * @group 纹理
 */
export interface HdrTextureOptions extends TextureCreateOptions {
    /** RGBA 线性浮点数据（长度必须为 `width * height * 4`） */
    data: Float32Array;
}

/**
 *
 * 与 `ImageTexture` 的区别：数据源是 `Float32Array`（`.hdr` 解码结果），
 * 走 `queue.writeTexture` 而不是 `copyExternalImageToTexture`；
 * `rgba16float` 需要先把 float32 编码成 half（见 `texture/float16.ts`）。
 *
 * 约定：
 * - 恒 `LINEAR_SRGB`（`.hdr` 本身是线性数据，不参与 sRGB 解码）；
 * - 保留 CPU 侧数据（可选），用于设备丢失后免下载重建。
 */
export class HdrTexture extends AbstractTexture<HdrTextureOptions> implements Asset {
    public assetKey = '';
    public readonly assetType = ASSET_TYPE.HDR;
    private _sourceData: Float32Array | null;

    constructor(
        name: string,
        key: string,
        data: Float32Array,
        width: number,
        height: number,
        partial?: Partial<TextureCreateOptions>
    ) {
        const opt: HdrTextureOptions = {
            data,
            width,
            height,
            format: partial?.format ?? TEXTURE_FORMAT.RGBA_16_FLOAT,
            colorSpace: partial?.colorSpace ?? COLOR_SPACE.LINEAR_SRGB,
            minFilter: partial?.minFilter ?? TEXTURE_FILTER_MODE.LINEAR,
            magFilter: partial?.magFilter ?? TEXTURE_FILTER_MODE.LINEAR,
            mipFilter: partial?.mipFilter ?? TEXTURE_FILTER_MODE.NEAREST,
            wrapU: partial?.wrapU ?? TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            wrapV: partial?.wrapV ?? TEXTURE_WRAP_MODE.CLAMP_TO_EDGE,
            generateMipmap: false,
            anisotropy: partial?.anisotropy ?? 0,
            sampleCount: partial?.sampleCount ?? 1,
            uvOffset: partial?.uvOffset ?? [0, 0],
            uvScale: partial?.uvScale ?? [1, 1],
            uvRotation: partial?.uvRotation ?? 0,
        };
        super(name, key, opt);
        this.assetKey = key;
        this._sourceData = data;
    }

    /** CPU 侧线性数据（设备恢复/PMREM 生成时复用）；`releaseSourceData()` 后可释放。 */
    public get sourceData(): Float32Array | null {
        return this._sourceData;
    }

    public releaseSourceData(): void {
        this._sourceData = null;
    }

    protected setDescriptor(options: HdrTextureOptions): GPUTextureDescriptor {
        return {
            size: [options.width, options.height],
            format: options.format,
            usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
            sampleCount: options.sampleCount ?? 1,
            mipLevelCount: 1,
        };
    }

    protected generateTextureResource(options: HdrTextureOptions): GPUTextureResource {
        const texRes = GPUTexturePool.instance.get(this.descriptor);
        uploadHdrData(texRes, options);
        return texRes;
    }

    public resize(_width: number, _height: number): void {
        // HDR 纹理不支持运行时改尺寸（重新加载或重建）
    }

    /** 设备丢失后重新上传（无需重新下载/解码）。 */
    public recreate(): void {
        if (this.destroyed || !this._sourceData) return;
        this.texRes = this.generateTextureResource({
            ...this.options,
            data: this._sourceData,
        });
        this.markRecreated();
    }

    public destroy(): void {
        if (this.destroyed) return;
        this._sourceData = null;
        GPUTexturePool.instance.release(this.texRes);
        this.finalizeDestroy();
    }
}

/** 把线性 float 数据写入纹理（16f 会先编码成 half）。 */
export function uploadHdrData(texRes: GPUTextureResource, options: HdrTextureOptions): void {
    const is32 = options.format === TEXTURE_FORMAT.RGBA_32_FLOAT;
    const bytesPerPixel = is32 ? 16 : 8;
    const expected = options.width * options.height * 4;

    let payload: ArrayBufferView;
    if (is32) {
        if (options.data.length !== expected) {
            throw new Error(
                `[HdrTexture] 数据长度不符：期望 ${expected}，实际 ${options.data.length}`
            );
        }
        payload = options.data;
    } else {
        if (options.format !== TEXTURE_FORMAT.RGBA_16_FLOAT) {
            throw new Error(`[HdrTexture] 不支持的格式：${options.format}（仅 rgba16float / rgba32float）`);
        }
        // 半精度路径：长度不符也在这里暴露，而不是让 GPU 读越界
        if (options.data.length !== expected) {
            throw new Error(
                `[HdrTexture] 数据长度不符：期望 ${expected}，实际 ${options.data.length}`
            );
        }
        payload = encodeFloat16Array(options.data);
    }

    texRes.write(
        payload as unknown as GPUAllowSharedBufferSource,
        { bytesPerRow: options.width * bytesPerPixel },
        [options.width, options.height]
    );
}
