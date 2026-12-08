/**
 * 音频系统配置。
 * @group 音频
 */
export interface AudioSystemConfig {
    /** AudioContext latencyHint，默认 interactive */
    latencyHint?: AudioContextLatencyCategory;
    /** 主音量 0~1，默认 1 */
    masterVolume?: number;
}

/**
 * 音频系统单例。
 * 负责 AudioContext 生命周期、主音量、unlock/resume/suspend 与音频解码。
 */
export class AudioSystem {
    private static _instance: AudioSystem | null = null;

    public static get instance(): AudioSystem {
        if (!AudioSystem._instance) {
            AudioSystem._instance = new AudioSystem();
        }
        return AudioSystem._instance;
    }

    private _context: AudioContext | null = null;
    private _masterGain: GainNode | null = null;
    private _masterVolume: number;
    private readonly _latencyHint: AudioContextLatencyCategory;

    constructor(config: AudioSystemConfig = {}) {
        this._masterVolume = clamp01(config.masterVolume ?? 1);
        this._latencyHint = config.latencyHint ?? 'interactive';
    }

    public get hasContext(): boolean {
        return this._context !== null;
    }

    public get context(): AudioContext {
        if (!this._context) {
            this._createContext();
        }
        return this._context!;
    }

    public get destination(): AudioNode {
        if (!this._masterGain) {
            this._createContext();
        }
        return this._masterGain!;
    }

    public get state(): AudioContextState {
        return this.context.state;
    }

    public get masterVolume(): number {
        return this._masterVolume;
    }

    public set masterVolume(value: number) {
        this._masterVolume = clamp01(value);
        if (this._masterGain) {
            this._masterGain.gain.value = this._masterVolume;
        }
    }

    public setMasterVolume(value: number): void {
        this.masterVolume = value;
    }

    /** 必须在用户手势中调用，解除浏览器自动播放限制。 */
    public async unlock(): Promise<void> {
        const context = this.context;
        if (context.state === 'suspended') {
            await context.resume();
        }
    }

    public async resume(): Promise<void> {
        await this.unlock();
    }

    public async suspend(): Promise<void> {
        if (this._context && this._context.state === 'running') {
            await this._context.suspend();
        }
    }

    public async decode(data: ArrayBuffer): Promise<AudioBuffer> {
        const context = this.context;
        return new Promise<AudioBuffer>((resolve, reject) => {
            context.decodeAudioData(data.slice(0), resolve, reject);
        });
    }

    public createBuffer(channels: number, length: number, sampleRate: number): AudioBuffer {
        return this.context.createBuffer(channels, length, sampleRate);
    }

    public destroy(): void {
        if (!this._context) return;
        const context = this._context;
        this._context = null;
        this._masterGain = null;
        if (context.state !== 'closed') {
            void context.close().catch(() => { });
        }
    }

    private _createContext(): void {
        const globalWithAudio = globalThis as unknown as {
            AudioContext?: typeof AudioContext;
            webkitAudioContext?: typeof AudioContext;
        };
        const Ctor = globalWithAudio.AudioContext ?? globalWithAudio.webkitAudioContext;
        if (!Ctor) {
            throw new Error('[AudioSystem] 当前环境不支持 AudioContext');
        }

        const context = new Ctor({ latencyHint: this._latencyHint });
        const masterGain = context.createGain();
        masterGain.gain.value = this._masterVolume;
        masterGain.connect(context.destination);

        this._context = context;
        this._masterGain = masterGain;
    }
}

function clamp01(value: number): number {
    return Math.max(0, Math.min(1, value));
}
