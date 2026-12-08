import type { RenderCommandQueue } from '../core/render/render-command-queue';
import { GpgpuJob } from './gpgpu-job';
import type { GpgpuJobConfig } from './gpgpu-job';
import { GpgpuReadback } from './gpgpu-readback';
import type { GpgpuReadbackConfig } from './gpgpu-readback';

/** GPGPU 运行器配置。 */
export interface GpgpuRunnerConfig {
    /** 调试标签 */
    name?: string;
    /** 每帧更新回调（打包 uniform / 更新 dispatch 规模） */
    onUpdate?: (delta: number, frameId: number) => void;
    /**
     * 自定义入队（用于 Ping-Pong 多步迭代等无法用固定作业列表表达的场景）。
     * 在固定作业之后、回读之前调用；返回值计入入队数量。
     */
    onEnqueue?: (queue: RenderCommandQueue) => number;
    /** 共享回读队列；省略时 Runner 自建并负责销毁 */
    readback?: GpgpuReadback;
    /** 自建回读队列的配置（提供 `readback` 时忽略） */
    readbackConfig?: GpgpuReadbackConfig;
}

/**
 * GPGPU 作业运行器。
 *
 * 职责：
 *  - 持有 `GpgpuJob` 列表，按 `order` + 添加顺序每帧入队；
 *  - 驱动回读队列（`enqueue` 末尾调用 `readback.enqueue`）；
 *  - 提供每帧 `onUpdate` 钩子（打包 uniform、调整 dispatch 规模）。
 *
 * 与引擎的接入方式：
 *  - 场景内：挂到 `GpgpuComputeComponent`，由 `GpgpuSystem` 更新、`GpgpuPass` 入队；
 *  - 场景外：`GpgpuPass.addRunner(runner)` 或自行在帧内调用 `runner.enqueue(queue)`。
 */
export class GpgpuRunner {
    public readonly name: string;
    public readonly readback: GpgpuReadback;

    private readonly _jobs: GpgpuJob[] = [];
    private readonly _onUpdate?: (delta: number, frameId: number) => void;
    private readonly _onEnqueue?: (queue: RenderCommandQueue) => number;
    private readonly _ownsReadback: boolean;
    private _frameId = 0;
    private _destroyed = false;

    constructor(config: GpgpuRunnerConfig = {}) {
        this.name = config.name ?? 'GpgpuRunner';
        this._onUpdate = config.onUpdate;
        this._onEnqueue = config.onEnqueue;
        this._ownsReadback = config.readback === undefined;
        this.readback = config.readback ?? new GpgpuReadback({
            ...config.readbackConfig,
            name: config.readbackConfig?.name ?? `${this.name}-readback`,
        });
    }

    public get jobs(): ReadonlyArray<GpgpuJob> {
        return this._jobs;
    }

    public get destroyed(): boolean {
        return this._destroyed;
    }

    /** 最近一次 `update` 的帧号（回读结果会带上该帧号） */
    public get frameId(): number {
        return this._frameId;
    }

    /** 添加作业（同 `order` 时按添加顺序执行） */
    public addJob(config: GpgpuJobConfig): GpgpuJob {
        if (this._destroyed) throw new Error(`[GpgpuRunner] ${this.name} 已销毁`);
        const job = new GpgpuJob(config);
        this._jobs.push(job);
        return job;
    }

    public removeJob(job: GpgpuJob): void {
        const index = this._jobs.indexOf(job);
        if (index < 0) return;
        this._jobs.splice(index, 1);
        job.destroy();
    }

    /** 每帧更新（由 GpgpuSystem / 组件调用） */
    public update(delta: number, frameId: number = 0): void {
        if (this._destroyed) return;
        this._frameId = frameId;
        this.readback.setFrameId(frameId);
        this._onUpdate?.(delta, frameId);
    }

    /**
     * 把全部作业与回读请求转成命令。
     * @returns 本次入队的作业数
     */
    public enqueue(queue: RenderCommandQueue): number {
        if (this._destroyed) return 0;

        const ordered = this._jobs.slice().sort((a, b) => a.order - b.order);
        let count = 0;
        for (const job of ordered) {
            if (job.enqueue(queue)) count++;
        }
        if (this._onEnqueue) count += this._onEnqueue(queue);
        this.readback.enqueue(queue);
        return count;
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        for (const job of this._jobs) job.destroy();
        this._jobs.length = 0;
        if (this._ownsReadback) this.readback.destroy();
    }

    /** 设备恢复：重建回读暂存池（作业绑定由使用方通过 `setBindings` 刷新） */
    public recreate(): void {
        if (this._destroyed) return;
        this.readback.recreate();
    }
}
