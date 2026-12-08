import { ASSET_ERROR_PHASE } from '../asset-error';
import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor, AudioAssetOptions } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { AudioAssetImpl } from '../assets/audio-asset';
import { AudioSystem } from '../../audio/audio-system';
import { createAbortError } from '../core/abort';
import { normalizeAssetUrl } from '../core/asset-key';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/** 音频加载器配置。 */
export interface AudioLoaderConfig extends AbstractAssetLoaderConfig {
    /** 默认是否使用流式模式，默认 false */
    streaming?: boolean;
}

/** 音频 Loader；返回 AudioAsset，支持解码与流式两种模式。 */
export class AudioLoader extends AbstractAssetLoader<ASSET_TYPE.AUDIO, AudioAssetImpl> {
    public readonly type = ASSET_TYPE.AUDIO;
    public readonly extensions = ['.mp3', '.ogg', '.wav', '.m4a', '.aac', '.flac', '.webm'] as const;
    public readonly mimeTypes = [
        'audio/mpeg',
        'audio/ogg',
        'audio/wav',
        'audio/mp4',
        'audio/aac',
        'audio/flac',
        'audio/webm',
    ] as const;

    private static _instance: AudioLoader | null = null;
    private readonly _streaming: boolean;

    constructor(config: AudioLoaderConfig = {}) {
        super(config);
        this._streaming = config.streaming ?? false;
    }

    public static get instance(): AudioLoader {
        if (!AudioLoader._instance) {
            AudioLoader._instance = new AudioLoader();
        }
        return AudioLoader._instance;
    }

    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.AUDIO>,
        context: AssetCreateContext
    ): Promise<AudioAssetImpl> {
        const options: AudioAssetOptions = descriptor.options ?? {};
        return (options.streaming ?? this._streaming)
            ? this._createStreaming(descriptor, context, options)
            : this._createDecoded(descriptor, context, options);
    }

    public destroy(asset: AudioAssetImpl): void {
        asset.destroy();
    }

    public recreate(_asset: AudioAssetImpl): void {
        // 音频是 CPU/媒体资源，设备丢失无需重建
    }

    private async _createDecoded(
        descriptor: AssetDescriptor<ASSET_TYPE.AUDIO>,
        context: AssetCreateContext,
        options: AudioAssetOptions
    ): Promise<AudioAssetImpl> {
        const bytes = await this.readBytes(descriptor, context);
        let buffer: AudioBuffer;

        try {
            buffer = await AudioSystem.instance.decode(bytes);
        } catch (error) {
            if (options.fallback === 'silent') {
                buffer = this._createSilentBuffer();
            } else {
                throw this.createError(
                    ASSET_ERROR_PHASE.DECODE,
                    `音频解码失败: ${(error as Error).message}`,
                    descriptor,
                    error
                );
            }
        }

        this.reportDone(context, bytes.byteLength);
        return AudioAssetImpl.fromBuffer(buffer, {
            loop: options.loop,
            volume: options.volume,
        });
    }

    private async _createStreaming(
        descriptor: AssetDescriptor<ASSET_TYPE.AUDIO>,
        context: AssetCreateContext,
        options: AudioAssetOptions
    ): Promise<AudioAssetImpl> {
        if (typeof document === 'undefined') {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                '当前环境不支持 audio 元素',
                descriptor
            );
        }

        const element = document.createElement('audio');
        element.crossOrigin = options.crossOrigin ?? 'anonymous';
        element.preload = options.preload ?? 'auto';
        element.loop = options.loop ?? false;
        element.volume = clamp01(options.volume ?? 1);
        element.src = normalizeAssetUrl(descriptor.url, this.baseUrl);

        try {
            await this._waitForMetadata(element, descriptor, context);
            const asset = AudioAssetImpl.fromElement(element, {
                loop: options.loop,
                volume: options.volume,
            });
            this.reportDone(context, 0);
            return asset;
        } catch (error) {
            this._disposeAudio(element);
            throw error;
        }
    }

    private async _waitForMetadata(
        element: HTMLAudioElement,
        descriptor: AssetDescriptor<ASSET_TYPE.AUDIO>,
        context: AssetCreateContext
    ): Promise<void> {
        if (element.readyState >= 1) return;

        await new Promise<void>((resolve, reject) => {
            let settled = false;
            const cleanup = () => {
                element.removeEventListener('loadedmetadata', onLoaded);
                element.removeEventListener('error', onError);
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
                `音频加载失败: ${element.error?.message ?? 'unknown'}`,
                descriptor,
                element.error ?? undefined
            )));
            const onAbort = () => finish(() => reject(createAbortError()));

            if (context.signal.aborted) {
                onAbort();
                return;
            }

            element.addEventListener('loadedmetadata', onLoaded, { once: true });
            element.addEventListener('error', onError, { once: true });
            context.signal.addEventListener('abort', onAbort, { once: true });
            element.load();
        });
    }

    private _createSilentBuffer(): AudioBuffer {
        return AudioSystem.instance.createBuffer(1, 1, 44100);
    }

    private _disposeAudio(element: HTMLAudioElement): void {
        try {
            element.pause();
            element.removeAttribute('src');
            element.load();
        } catch {
            // 元素已卸载时忽略
        }
    }
}

function clamp01(value: number): number {
    return Math.max(0, Math.min(1, value));
}
