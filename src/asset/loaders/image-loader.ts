import { ASSET_ERROR_PHASE } from '../asset-error';
import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor, ImageAssetOptions } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { ImageTexture } from '../../texture/image-texture';
import type { ImageTextureSource } from '../../texture/image-source';
import {
    createSolidImageBitmap,
    decodeImageBitmapFromBytes,
    inferImageMimeType,
} from '../../texture/image-source';
import { isAbortError } from '../core/abort';
import { normalizeAssetUrl } from '../core/asset-key';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/** 图片加载器配置。 */
export interface ImageLoaderConfig extends AbstractAssetLoaderConfig {
    /** 加载失败兜底，默认 'magenta'；descriptor.options.fallback 优先 */
    fallback?: 'magenta' | 'reject';
}

/** 图片 Loader；返回可直接赋给材质的 ImageTexture。 */
export class ImageLoader extends AbstractAssetLoader<ASSET_TYPE.IMAGE, ImageTexture> {
    public readonly type = ASSET_TYPE.IMAGE;
    public readonly extensions = [
        '.png',
        '.jpg',
        '.jpeg',
        '.webp',
        '.gif',
        '.bmp',
        '.avif',
    ] as const;
    public readonly mimeTypes = [
        'image/png',
        'image/jpeg',
        'image/webp',
        'image/gif',
        'image/bmp',
        'image/avif',
    ] as const;

    private static _instance: ImageLoader | null = null;
    private readonly _fallback: 'magenta' | 'reject';

    constructor(config: ImageLoaderConfig = {}) {
        super(config);
        this._fallback = config.fallback ?? 'magenta';
    }

    public static get instance(): ImageLoader {
        if (!ImageLoader._instance) {
            ImageLoader._instance = new ImageLoader();
        }
        return ImageLoader._instance;
    }

    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.IMAGE>,
        context: AssetCreateContext
    ): Promise<ImageTexture> {
        try {
            return await this._createImage(descriptor, context);
        } catch (error) {
            const fallback = descriptor.options?.fallback ?? this._fallback;
            if (fallback === 'reject' || isAbortError(error)) {
                throw error;
            }
            console.warn(`[ImageLoader] 加载 ${descriptor.url} 失败，使用品红兜底`, error);
            return this._createFallback(descriptor, context);
        }
    }

    public destroy(asset: ImageTexture): void {
        asset.destroy();
    }

    public async recreate(asset: ImageTexture): Promise<void> {
        await asset.recreate();
    }

    protected estimateBytes(descriptor: AssetDescriptor<ASSET_TYPE.IMAGE>): number {
        const width = descriptor.options?.width ?? 0;
        const height = descriptor.options?.height ?? 0;
        return width > 0 && height > 0 ? width * height * 4 : 0;
    }

    private async _createImage(
        descriptor: AssetDescriptor<ASSET_TYPE.IMAGE>,
        context: AssetCreateContext
    ): Promise<ImageTexture> {
        const sourceDef = descriptor.source;
        const options: ImageAssetOptions = descriptor.options ?? {};
        let bitmap: ImageBitmap;
        let source: ImageTextureSource | null = null;
        let byteLength = 0;

        if (sourceDef?.kind === 'bitmap') {
            bitmap = sourceDef.bitmap;
        } else {
            const bytes = await this.readBytes(descriptor, context);
            byteLength = bytes.byteLength;
            const mimeType = sourceDef?.kind === 'data'
                ? sourceDef.mimeType ?? inferImageMimeType(descriptor.url)
                : inferImageMimeType(
                    sourceDef?.kind === 'url' ? sourceDef.url : descriptor.url
                );

            try {
                bitmap = await decodeImageBitmapFromBytes(new Uint8Array(bytes), mimeType);
            } catch (error) {
                throw this.createError(
                    ASSET_ERROR_PHASE.DECODE,
                    `图片解码失败: ${(error as Error).message}`,
                    descriptor,
                    error
                );
            }

            const recreateSource = options.recreateSource ?? 'refetch';
            if (recreateSource !== 'none') {
                if (sourceDef?.kind === 'data') {
                    if (recreateSource === 'keep-data') {
                        source = {
                            kind: 'data',
                            data: new Uint8Array(bytes.slice(0)),
                            mimeType,
                        };
                    }
                } else {
                    const sourceUrl = sourceDef?.kind === 'url'
                        ? sourceDef.url
                        : descriptor.url;
                    source = {
                        kind: 'url',
                        url: normalizeAssetUrl(sourceUrl, this.baseUrl),
                    };
                }
            }
        }

        const texture = ImageTexture.createFromBitmap(
            descriptor.url || this.keyOf(descriptor),
            source?.kind === 'url' ? source.url : this.keyOf(descriptor),
            bitmap,
            options,
            source
        );
        this.reportDone(context, byteLength);
        return texture;
    }

    private async _createFallback(
        descriptor: AssetDescriptor<ASSET_TYPE.IMAGE>,
        context: AssetCreateContext
    ): Promise<ImageTexture> {
        let bitmap: ImageBitmap;
        try {
            bitmap = await createSolidImageBitmap([255, 0, 255, 255]);
        } catch (error) {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                '品红兜底纹理创建失败',
                descriptor,
                error
            );
        }

        const texture = ImageTexture.createFromBitmap(
            'image_fallback_magenta',
            'fallback:magenta',
            bitmap,
            { generateMipmap: false },
            null
        );
        this.reportDone(context, 4);
        return texture;
    }
}
