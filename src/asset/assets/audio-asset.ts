import { ASSET_TYPE } from '../asset-types';
import type { Asset } from '../asset-types';
import { AudioSystem } from '../../audio/audio-system';
import { AudioBufferPlayback, MediaElementPlayback } from '../../audio/audio-playback';
import { AbstractValueAsset } from './abstract-value-asset';

/** 音频播放选项。 */
export interface AudioPlayOptions {
    loop?: boolean;
    /** 0~1 */
    volume?: number;
    playbackRate?: number;
    /** 起始时间（秒） */
    offset?: number;
    /** 淡入时长（秒） */
    fadeIn?: number;
    destination?: AudioNode;
}

/** 音频播放句柄（用于暂停 / 停止 / 调节音量等）。 */
export interface AudioPlayback {
    /** 播放自然结束或 stop() 后 resolve */
    readonly ended: Promise<void>;
    setVolume(volume: number, fade?: number): void;
    stop(fadeOut?: number): void;
    /** 仅流式模式支持 */
    pause?(): void;
    /** 仅流式模式支持 */
    seek?(time: number): void;
}

/** 音频资产；支持解码模式与流式模式。 */
export interface AudioAsset extends Asset {
    readonly duration: number;
    readonly sampleRate: number;
    readonly channels: number;
    /** 解码模式下的 PCM 数据；流式模式为 null */
    readonly buffer: AudioBuffer | null;
    /** 流式模式下的媒体元素；解码模式为 null */
    readonly element: HTMLAudioElement | null;
    play(options?: AudioPlayOptions): AudioPlayback;
}

/** 音频资产初始化选项。 */
export interface AudioAssetInitOptions {
    loop?: boolean;
    /** 0~1 */
    volume?: number;
}

/**
 * AudioAsset 默认实现。
 *
 * - 解码模式：持有 AudioBuffer，每次 play 创建独立的 AudioBufferSourceNode；
 * - 流式模式：持有 HTMLAudioElement，play 创建 MediaElementPlayback；
 * - play() 内部 retain，播放结束/stop 时 release。
 */
export class AudioAssetImpl extends AbstractValueAsset implements AudioAsset {
    public readonly assetType = ASSET_TYPE.AUDIO;

    private _buffer: AudioBuffer | null;
    private _element: HTMLAudioElement | null;
    private readonly _loop: boolean;
    private readonly _volume: number;
    private readonly _playbacks = new Set<AudioPlayback>();
    private _disposed = false;

    private constructor(
        buffer: AudioBuffer | null,
        element: HTMLAudioElement | null,
        options: AudioAssetInitOptions = {}
    ) {
        super();
        this._buffer = buffer;
        this._element = element;
        this._loop = options.loop ?? false;
        this._volume = clamp01(options.volume ?? 1);
    }

    public static fromBuffer(
        buffer: AudioBuffer,
        options: AudioAssetInitOptions = {}
    ): AudioAssetImpl {
        return new AudioAssetImpl(buffer, null, options);
    }

    public static fromElement(
        element: HTMLAudioElement,
        options: AudioAssetInitOptions = {}
    ): AudioAssetImpl {
        return new AudioAssetImpl(null, element, options);
    }

    public get duration(): number {
        if (this._buffer) return this._buffer.duration;
        if (this._element) {
            return Number.isFinite(this._element.duration) ? this._element.duration : 0;
        }
        return 0;
    }

    public get sampleRate(): number {
        return this._buffer?.sampleRate ?? 0;
    }

    public get channels(): number {
        return this._buffer?.numberOfChannels ?? 0;
    }

    public get buffer(): AudioBuffer | null {
        return this._buffer;
    }

    public get element(): HTMLAudioElement | null {
        return this._element;
    }

    public play(options: AudioPlayOptions = {}): AudioPlayback {
        if (this._disposed) {
            throw new Error('[AudioAsset] 资产已释放，无法播放');
        }

        const loop = options.loop ?? this._loop;
        const volume = options.volume ?? this._volume;
        this.retain();

        let playback!: AudioPlayback;
        let released = false;
        const onEnded = () => {
            if (released) return;
            released = true;
            this._playbacks.delete(playback);
            if (!this._disposed) {
                this.release();
            }
        };

        try {
            if (this._buffer) {
                const system = AudioSystem.instance;
                void system.unlock().catch(() => { });
                playback = new AudioBufferPlayback(
                    system.context,
                    system.destination,
                    this._buffer,
                    { ...options, loop, volume },
                    onEnded
                );
            } else if (this._element) {
                playback = new MediaElementPlayback(
                    this._element,
                    { ...options, loop, volume },
                    onEnded
                );
            } else {
                throw new Error('[AudioAsset] 没有可播放的音频数据');
            }
        } catch (error) {
            if (!this._disposed) this.release();
            throw error;
        }

        this._playbacks.add(playback);
        return playback;
    }

    /** 音频是 CPU/媒体资源，设备丢失无需重建。 */
    public recreate(): void {
        // no-op
    }

    public destroy(): void {
        if (this._disposed) return;
        this._disposed = true;

        for (const playback of Array.from(this._playbacks)) {
            try {
                playback.stop();
            } catch {
                // 忽略停止失败
            }
        }
        this._playbacks.clear();
        this._buffer = null;

        if (this._element) {
            try {
                this._element.pause();
                this._element.removeAttribute('src');
                this._element.load();
            } catch {
                // 忽略媒体元素清理错误
            }
            this._element = null;
        }
    }
}

function clamp01(value: number): number {
    return Math.max(0, Math.min(1, value));
}

