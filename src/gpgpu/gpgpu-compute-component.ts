import { COMPONENT_TYPE } from '../constant';
import { Component } from '../core/component';
import type { RenderCommandQueue } from '../core/render/render-command-queue';
import type { GpgpuRunner } from './gpgpu-runner';

/** GPGPU 计算组件配置。 */
export interface GpgpuComputeComponentConfig {
    name?: string;
    /** 由组件驱动的运行器 */
    runner: GpgpuRunner;
    /** 是否自动开始（默认 true） */
    autoPlay?: boolean;
    /** 是否由组件负责销毁 runner（默认 true） */
    ownsRunner?: boolean;
}

/**
 * GPGPU 计算组件。
 *
 * 与粒子组件的结构保持一致：
 *  - `GpgpuSystem` 每帧调用 `update()`（打包 uniform / 推进内部时间）；
 *  - `GpgpuPass` 每帧遍历实体调用 `enqueue()`（转成 ComputeDispatch 命令）。
 *
 * 说明：组件只负责"驱动"，不持有缓冲/管线；资源仍在 `GpgpuRunner` 及其作业中。
 */
export class GpgpuComputeComponent extends Component {
    public readonly runner: GpgpuRunner;

    private readonly _ownsRunner: boolean;
    private _paused: boolean;

    constructor(config: GpgpuComputeComponentConfig) {
        super(COMPONENT_TYPE.GPGPU, { name: config.name });
        if (!config.runner) {
            throw new Error('[GpgpuComputeComponent] 必须提供 runner');
        }
        this.runner = config.runner;
        this._ownsRunner = config.ownsRunner ?? true;
        this._paused = !(config.autoPlay ?? true);
    }

    public get isPaused(): boolean {
        return this._paused;
    }

    public get ownsRunner(): boolean {
        return this._ownsRunner;
    }

    /** 由 GpgpuSystem 每帧调用 */
    public update(delta: number, frameId: number = 0): void {
        if (!this.enabled || this._paused) return;
        this.runner.update(delta, frameId);
    }

    /** 由 GpgpuPass 每帧调用；返回本次入队的作业数 */
    public enqueue(queue: RenderCommandQueue): number {
        if (!this.enabled) return 0;
        return this.runner.enqueue(queue);
    }

    public pause(): this {
        this._paused = true;
        return this;
    }

    public play(): this {
        this._paused = false;
        return this;
    }

    public destroy(): void {
        if (this._ownsRunner) this.runner.destroy();
        super.destroy();
    }
}
