import type { VideoTexture } from '../../texture/video-texture';
import { ASSET_TYPE } from '../asset-types';
import type { Asset } from '../asset-types';
import { AbstractValueAsset } from './abstract-value-asset';

/**
 * 视频资产。
 * 使用薄包装拥有 HTMLVideoElement、帧回调与播放状态的生命周期。
 */
export interface VideoAsset extends Asset {
    readonly element: HTMLVideoElement;
    readonly texture: VideoTexture;
    readonly playing: boolean;
    readonly autoUpdate: boolean;
    play(): Promise<void>;
    pause(): void;
    seek(time: number): void;
    setLoop(loop: boolean): void;
    setMuted(muted: boolean): void;
}

/** 视频资产初始化选项。 */
export interface VideoAssetInitOptions {
    /** 是否自动上传视频帧，默认 true */
    autoUpdate?: boolean;
}

interface VideoFrameCallbacks {
    requestVideoFrameCallback?(callback: (now: number, metadata: unknown) => void): number;
    cancelVideoFrameCallback?(handle: number): void;
}

type VideoFrameElement = HTMLVideoElement & VideoFrameCallbacks;

/**
 * VideoAsset 默认实现。
 * 播放/暂停事件驱动 requestVideoFrameCallback；不支持时回退 requestAnimationFrame。
 */
export class VideoAssetImpl extends AbstractValueAsset implements VideoAsset {
    public readonly assetType = ASSET_TYPE.VIDEO;
    public readonly element: HTMLVideoElement;
    public readonly texture: VideoTexture;
    public readonly autoUpdate: boolean;

    private _playing = false;
    private _disposed = false;
    private _frameHandle: number | null = null;
    private _frameViaVideo = false;

    private readonly _onPlay: () => void;
    private readonly _onPause: () => void;
    private readonly _onEnded: () => void;

    constructor(
        element: HTMLVideoElement,
        texture: VideoTexture,
        options: VideoAssetInitOptions = {}
    ) {
        super();
        this.element = element;
        this.texture = texture;
        this.autoUpdate = options.autoUpdate ?? true;

        this._onPlay = () => {
            this._playing = true;
            this._startFrames();
        };
        this._onPause = () => {
            this._playing = false;
            this._stopFrames();
        };
        this._onEnded = this._onPause;

        element.addEventListener('play', this._onPlay);
        element.addEventListener('pause', this._onPause);
        element.addEventListener('ended', this._onEnded);

        if (!element.paused && !element.ended) {
            this._playing = true;
            this._startFrames();
        }
    }

    public get playing(): boolean {
        return this._playing;
    }

    public async play(): Promise<void> {
        if (this._disposed) return;
        await this.element.play();
        this._playing = !this.element.paused && !this.element.ended;
        this._startFrames();
    }

    public pause(): void {
        if (this._disposed) return;
        this.element.pause();
        this._playing = false;
        this._stopFrames();
    }

    public seek(time: number): void {
        if (this._disposed) return;
        this.element.currentTime = Math.max(0, time);
    }

    public setLoop(loop: boolean): void {
        this.element.loop = loop;
    }

    public setMuted(muted: boolean): void {
        this.element.muted = muted;
    }

    /** 设备丢失/来源变化后重建 VideoTexture 的 GPU 资源。 */
    public recreate(): void {
        if (this._disposed) return;
        this.texture.recreate();
    }

    private _startFrames(): void {
        if (!this.autoUpdate
            || this._disposed
            || this._frameHandle !== null
            || this.element.paused) {
            return;
        }

        const element = this.element as VideoFrameElement;
        if (typeof element.requestVideoFrameCallback === 'function') {
            this._frameViaVideo = true;
            this._frameHandle = element.requestVideoFrameCallback(() => {
                this._frameHandle = null;
                if (this._disposed || this.element.paused) return;
                this.texture.updateVideo();
                this._startFrames();
            });
            return;
        }

        if (typeof requestAnimationFrame === 'function') {
            this._frameViaVideo = false;
            this._frameHandle = requestAnimationFrame(() => {
                this._frameHandle = null;
                if (this._disposed || this.element.paused) return;
                this.texture.updateVideo();
                this._startFrames();
            });
        }
    }

    private _stopFrames(): void {
        if (this._frameHandle === null) return;

        const element = this.element as VideoFrameElement;
        if (this._frameViaVideo && typeof element.cancelVideoFrameCallback === 'function') {
            element.cancelVideoFrameCallback(this._frameHandle);
        } else if (typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(this._frameHandle);
        }
        this._frameHandle = null;
    }

    public destroy(): void {
        if (this._disposed) return;
        this._disposed = true;

        this._stopFrames();
        this.element.removeEventListener('play', this._onPlay);
        this.element.removeEventListener('pause', this._onPause);
        this.element.removeEventListener('ended', this._onEnded);

        try {
            this.element.pause();
        } catch {
            // 某些测试/无媒体环境中 pause 可能抛错
        }
        try {
            this.element.removeAttribute('src');
            this.element.load();
        } catch {
            // 元素已卸载时忽略
        }

        this.texture.destroy();
    }
}

