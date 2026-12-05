import type {
    AudioPlayOptions,
    AudioPlayback,
} from '../asset/assets/audio-asset';

function clamp01(value: number): number {
    return Math.max(0, Math.min(1, value));
}

/**
 * 基于 AudioBufferSourceNode 的播放句柄。
 * 支持循环、音量、淡入淡出、音调与自定义 destination。
 */
export class AudioBufferPlayback implements AudioPlayback {
    public readonly ended: Promise<void>;

    private readonly _context: AudioContext;
    private readonly _source: AudioBufferSourceNode;
    private readonly _gain: GainNode;
    private readonly _onEnded?: () => void;
    private _resolveEnded!: () => void;
    private _finished = false;

    constructor(
        context: AudioContext,
        destination: AudioNode,
        buffer: AudioBuffer,
        options: AudioPlayOptions,
        onEnded?: () => void
    ) {
        this._context = context;
        this._onEnded = onEnded;
        this.ended = new Promise<void>(resolve => {
            this._resolveEnded = resolve;
        });

        const now = context.currentTime;
        const volume = clamp01(options.volume ?? 1);
        const gain = context.createGain();
        gain.gain.value = volume;
        gain.connect(options.destination ?? destination);

        const source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = options.loop ?? false;
        source.playbackRate.value = options.playbackRate ?? 1;
        source.connect(gain);
        source.onended = () => this._finish();

        this._gain = gain;
        this._source = source;

        const fadeIn = Math.max(0, options.fadeIn ?? 0);
        if (fadeIn > 0) {
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(volume, now + fadeIn);
        }

        source.start(now, Math.max(0, options.offset ?? 0));
    }

    public setVolume(volume: number, fade = 0): void {
        if (this._finished) return;
        const now = this._context.currentTime;
        const target = clamp01(volume);
        this._gain.gain.cancelScheduledValues(now);
        this._gain.gain.setValueAtTime(this._gain.gain.value, now);
        if (fade > 0) {
            this._gain.gain.linearRampToValueAtTime(target, now + fade);
        } else {
            this._gain.gain.setValueAtTime(target, now);
        }
    }

    public stop(fadeOut = 0): void {
        if (this._finished) return;
        const now = this._context.currentTime;

        if (fadeOut > 0) {
            this.setVolume(0, fadeOut);
            try {
                this._source.stop(now + fadeOut);
            } catch {
                this._finish();
            }
            return;
        }

        try {
            this._source.stop();
        } catch {
            // 已经停止
        }
        this._finish();
    }

    private _finish(): void {
        if (this._finished) return;
        this._finished = true;
        try {
            this._source.disconnect();
        } catch {
            // 忽略
        }
        try {
            this._gain.disconnect();
        } catch {
            // 忽略
        }
        this._resolveEnded();
        this._onEnded?.();
    }
}

/** 基于 HTMLAudioElement 的流式播放句柄。 */
export class MediaElementPlayback implements AudioPlayback {
    public readonly ended: Promise<void>;

    private readonly _element: HTMLAudioElement;
    private readonly _onEnded?: () => void;
    private readonly _handleEnded: () => void;
    private _resolveEnded!: () => void;
    private _finished = false;

    constructor(
        element: HTMLAudioElement,
        options: AudioPlayOptions,
        onEnded?: () => void
    ) {
        this._element = element;
        this._onEnded = onEnded;
        this.ended = new Promise<void>(resolve => {
            this._resolveEnded = resolve;
        });

        element.loop = options.loop ?? element.loop;
        element.volume = clamp01(options.volume ?? element.volume);
        if (options.playbackRate !== undefined) {
            element.playbackRate = options.playbackRate;
        }
        if (options.offset !== undefined) {
            element.currentTime = Math.max(0, options.offset);
        }

        this._handleEnded = () => this._finish();
        element.addEventListener('ended', this._handleEnded);

        void element.play().catch(error => {
            console.warn('[AudioPlayback] 媒体播放失败', error);
            this.stop();
        });
    }

    public setVolume(volume: number, _fade = 0): void {
        this._element.volume = clamp01(volume);
    }

    public stop(_fadeOut = 0): void {
        if (this._finished) return;
        try {
            this._element.pause();
            this._element.currentTime = 0;
        } catch {
            // 忽略媒体元素清理错误
        }
        this._finish();
    }

    public pause(): void {
        this._element.pause();
    }

    public seek(time: number): void {
        this._element.currentTime = Math.max(0, time);
    }

    private _finish(): void {
        if (this._finished) return;
        this._finished = true;
        this._element.removeEventListener('ended', this._handleEnded);
        this._resolveEnded();
        this._onEnded?.();
    }
}
