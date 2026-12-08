import type {
    AudioPlayOptions,
    AudioPlayback,
} from '../asset/assets/audio-asset';

function clamp01(value: number): number {
    return Math.max(0, Math.min(1, value));
}

/**
 * 基于 `AudioBufferSourceNode` 的播放句柄。
 *
 * @remarks
 * 支持循环、音量、淡入淡出、播放速率（音调）与自定义 destination。
 * @group 音频
 */
export class AudioBufferPlayback implements AudioPlayback {
    /** 播放结束（自然结束或被停止）时 resolve 的 Promise。 */
    public readonly ended: Promise<void>;

    private readonly _context: AudioContext;
    private readonly _source: AudioBufferSourceNode;
    private readonly _gain: GainNode;
    private readonly _onEnded?: () => void;
    private _resolveEnded!: () => void;
    private _finished = false;

    /**
     * 创建并立即开始播放。
     * @param context 所属 AudioContext
     * @param destination 默认输出目标节点
     * @param buffer 待播放的音频缓冲
     * @param options 播放选项（音量 / 循环 / 淡入 / 速率 / 起点 / 目标节点）
     * @param onEnded 结束回调
     */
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

    /**
     * 设置音量。
     * @param volume 目标音量（`[0, 1]`）
     * @param fade 淡变时长（秒），0 表示立即
     */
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

    /**
     * 停止播放。
     * @param fadeOut 淡出时长（秒），0 表示立即停止
     */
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

    /** 结束播放：断开节点、resolve `ended` 并触发回调。 */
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

/**
 * 基于 `HTMLAudioElement` 的流式播放句柄。
 *
 * @remarks
 * 通过媒体元素播放（适合长音频 / 流式），不支持采样级淡入淡出，音量变更立即生效。
 * @group 音频
 */
export class MediaElementPlayback implements AudioPlayback {
    /** 播放结束（自然结束或被停止）时 resolve 的 Promise。 */
    public readonly ended: Promise<void>;

    private readonly _element: HTMLAudioElement;
    private readonly _onEnded?: () => void;
    private readonly _handleEnded: () => void;
    private _resolveEnded!: () => void;
    private _finished = false;

    /**
     * 应用选项并开始播放。
     * @param element 目标音频元素
     * @param options 播放选项（音量 / 循环 / 速率 / 起点）
     * @param onEnded 结束回调
     */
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

    /**
     * 设置音量（立即生效）。
     * @param volume 目标音量（`[0, 1]`）
     * @param _fade 忽略：媒体元素不支持采样级淡变
     */
    public setVolume(volume: number, _fade = 0): void {
        this._element.volume = clamp01(volume);
    }

    /**
     * 停止播放并复位到开头。
     * @param _fadeOut 忽略：媒体元素不支持采样级淡出
     */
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

    /** 暂停播放（可再次播放）。 */
    public pause(): void {
        this._element.pause();
    }

    /**
     * 跳转到指定时间。
     * @param time 目标时间（秒）
     */
    public seek(time: number): void {
        this._element.currentTime = Math.max(0, time);
    }

    /** 结束播放：解绑事件、resolve `ended` 并触发回调。 */
    private _finish(): void {
        if (this._finished) return;
        this._finished = true;
        this._element.removeEventListener('ended', this._handleEnded);
        this._resolveEnded();
        this._onEnded?.();
    }
}
