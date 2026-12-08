import { ASSET_ERROR_PHASE } from '../asset-error';
import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor, VideoAssetOptions } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { createAbortError } from '../core/abort';
import { normalizeAssetUrl } from '../core/asset-key';
import { VideoAssetImpl } from '../assets/video-asset';
import { VideoTexture } from '../../texture/video-texture';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/** 视频加载器配置。 */
export interface VideoLoaderConfig extends AbstractAssetLoaderConfig {
    /** 默认是否自动上传视频帧，默认 true */
    autoUpdate?: boolean;
}

/** 视频 Loader；返回 VideoAsset，拥有元素、纹理与播放状态。 */
export class VideoLoader extends AbstractAssetLoader<ASSET_TYPE.VIDEO, VideoAssetImpl> {
    public readonly type = ASSET_TYPE.VIDEO;
    public readonly extensions = ['.mp4', '.webm', '.ogv', '.ogg', '.mov', '.m4v'] as const;
    public readonly mimeTypes = [
        'video/mp4',
        'video/webm',
        'video/ogg',
        'video/quicktime',
    ] as const;

    private static _instance: VideoLoader | null = null;
    private readonly _autoUpdate: boolean;

    constructor(config: VideoLoaderConfig = {}) {
        super(config);
        this._autoUpdate = config.autoUpdate ?? true;
    }

    public static get instance(): VideoLoader {
        if (!VideoLoader._instance) {
            VideoLoader._instance = new VideoLoader();
        }
        return VideoLoader._instance;
    }

    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.VIDEO>,
        context: AssetCreateContext
    ): Promise<VideoAssetImpl> {
        if (typeof document === 'undefined') {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                '当前环境不支持 video 元素',
                descriptor
            );
        }

        const options: VideoAssetOptions = descriptor.options ?? {};
        const video = this._createVideo(descriptor, options);
        let texture: VideoTexture | null = null;

        try {
            await this._waitForFrame(video, descriptor, context);
            texture = VideoTexture.create(
                descriptor.url || this.keyOf(descriptor),
                video,
                false,
                options.texture
            );

            const asset = new VideoAssetImpl(video, texture, {
                autoUpdate: options.autoUpdate ?? this._autoUpdate,
            });

            if (options.autoplay) {
                try {
                    await asset.play();
                } catch (error) {
                    console.warn('[VideoLoader] 自动播放被浏览器阻止', error);
                }
            }

            this.reportDone(context, 0);
            return asset;
        } catch (error) {
            texture?.destroy();
            this._disposeVideo(video);
            throw error;
        }
    }

    public destroy(asset: VideoAssetImpl): void {
        asset.destroy();
    }

    public recreate(asset: VideoAssetImpl): void {
        asset.recreate();
    }

    private _createVideo(
        descriptor: AssetDescriptor<ASSET_TYPE.VIDEO>,
        options: VideoAssetOptions
    ): HTMLVideoElement {
        const video = document.createElement('video');
        video.crossOrigin = options.crossOrigin ?? 'anonymous';
        video.muted = options.muted ?? true;
        video.loop = options.loop ?? false;
        video.playsInline = options.playsInline ?? true;
        video.preload = 'auto';
        video.src = normalizeAssetUrl(descriptor.url, this.baseUrl);
        return video;
    }

    private async _waitForFrame(
        video: HTMLVideoElement,
        descriptor: AssetDescriptor<ASSET_TYPE.VIDEO>,
        context: AssetCreateContext
    ): Promise<void> {
        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
            return;
        }

        await new Promise<void>((resolve, reject) => {
            let settled = false;
            const cleanup = () => {
                video.removeEventListener('loadeddata', onLoaded);
                video.removeEventListener('error', onError);
                context.signal.removeEventListener('abort', onAbort);
            };
            const finish = (action: () => void) => {
                if (settled) return;
                settled = true;
                cleanup();
                action();
            };
            const onLoaded = () => finish(resolve);
            const onError = () => finish(() => reject(this.createError(
                ASSET_ERROR_PHASE.FETCH,
                `视频加载失败: ${video.error?.message ?? 'unknown'}`,
                descriptor,
                video.error ?? undefined
            )));
            const onAbort = () => finish(() => reject(createAbortError()));

            if (context.signal.aborted) {
                onAbort();
                return;
            }

            video.addEventListener('loadeddata', onLoaded, { once: true });
            video.addEventListener('error', onError, { once: true });
            context.signal.addEventListener('abort', onAbort, { once: true });
            video.load();
        });

        if (video.videoWidth <= 0 || video.videoHeight <= 0) {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                '视频没有可用的宽高',
                descriptor
            );
        }
    }

    private _disposeVideo(video: HTMLVideoElement): void {
        try {
            video.pause();
        } catch {
            // 忽略无媒体环境错误
        }
        try {
            video.removeAttribute('src');
            video.load();
        } catch {
            // 元素已卸载时忽略
        }
    }
}
