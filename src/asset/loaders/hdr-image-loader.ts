import { ASSET_ERROR_PHASE } from '../asset-error';
import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor, HdrAssetOptions } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { HdrTexture } from '../../texture/hdr-texture';
import { decodeRgbe } from '../formats/hdr/rgbe-decoder';
import { isAbortError } from '../core/abort';
import { normalizeAssetUrl } from '../core/asset-key';
import { TEXTURE_FORMAT } from '../../constant';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/** HDR 图片加载器配置。 */
export interface HdrImageLoaderConfig extends AbstractAssetLoaderConfig {
    /** 失败兜底：'reject'（默认，失败即抛出）/ 'black'（1×1 黑环境，保证链路不断） */
    fallback?: 'reject' | 'black';
}

/**
 * HDR 环境贴图 Loader。
 *
 * 与 `ImageLoader` 并列而不是合并：`AssetSystem` 按 `ASSET_TYPE` 路由，
 * `.hdr` 走 RGBE 解码 + `queue.writeTexture`，与 `createImageBitmap` 路径完全不同。
 *
 * 产物 `HdrTexture` 恒为 `LINEAR_SRGB`（`.hdr` 数据本身是线性的）。
 */
export class HdrImageLoader extends AbstractAssetLoader<ASSET_TYPE.HDR, HdrTexture> {
    public readonly type = ASSET_TYPE.HDR;
    public readonly extensions = ['.hdr', '.rgbe'] as const;
    public readonly mimeTypes = ['image/vnd.radiance', 'image/x-hdr'] as const;

    private static _instance: HdrImageLoader | null = null;
    private readonly _fallback: 'reject' | 'black';

    constructor(config: HdrImageLoaderConfig = {}) {
        super(config);
        this._fallback = config.fallback ?? 'reject';
    }

    public static get instance(): HdrImageLoader {
        if (!HdrImageLoader._instance) {
            HdrImageLoader._instance = new HdrImageLoader();
        }
        return HdrImageLoader._instance;
    }

    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.HDR>,
        context: AssetCreateContext
    ): Promise<HdrTexture> {
        try {
            return await this._createHdr(descriptor, context);
        } catch (error) {
            if (this._fallback === 'reject' || isAbortError(error)) throw error;
            console.warn(`[HdrImageLoader] 加载 ${descriptor.url} 失败，使用黑色兜底`, error);
            return this._createFallback();
        }
    }

    public destroy(asset: HdrTexture): void {
        asset.destroy();
    }

    public recreate(asset: HdrTexture): void {
        asset.recreate();
    }

    protected keySuffix(): string {
        return 'rgbe';
    }

    protected estimateBytes(descriptor: AssetDescriptor<ASSET_TYPE.HDR>): number {
        const width = descriptor.options?.width ?? 0;
        const height = descriptor.options?.height ?? 0;
        return width > 0 && height > 0 ? width * height * 8 : 0;
    }

    private async _createHdr(
        descriptor: AssetDescriptor<ASSET_TYPE.HDR>,
        context: AssetCreateContext
    ): Promise<HdrTexture> {
        const options: HdrAssetOptions = descriptor.options ?? {};
        const bytes = await this.readBytes(descriptor, context);

        let decoded;
        try {
            decoded = decodeRgbe(new Uint8Array(bytes), { flipY: options.flipY === true });
        } catch (error) {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                `.hdr 解码失败: ${(error as Error).message}`,
                descriptor,
                error
            );
        }

        const format = options.format ?? TEXTURE_FORMAT.RGBA_16_FLOAT;
        if (format !== TEXTURE_FORMAT.RGBA_16_FLOAT && format !== TEXTURE_FORMAT.RGBA_32_FLOAT) {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                `HDR 纹理只支持 rgba16float / rgba32float，收到 ${format}`,
                descriptor
            );
        }

        const key = descriptor.key ?? normalizeAssetUrl(descriptor.url, this.baseUrl);
        const texture = new HdrTexture(
            descriptor.url || key,
            key,
            decoded.data,
            decoded.width,
            decoded.height,
            { ...options, format }
        );
        if (options.keepSource === false) {
            texture.releaseSourceData();
        }
        texture.retain();
        this.reportDone(context, bytes.byteLength);
        return texture;
    }

    private _createFallback(): HdrTexture {
        const texture = new HdrTexture(
            'hdr_fallback_black',
            'fallback:hdr-black',
            new Float32Array([0, 0, 0, 1]),
            1,
            1
        );
        texture.retain();
        return texture;
    }
}
