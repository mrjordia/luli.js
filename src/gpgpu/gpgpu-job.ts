import { PASS_PRIORITY } from '../constant';
import { Stats } from '../util/stats';
import type { RenderCommandQueue } from '../core/render/render-command-queue';
import { GPGPU_STATS_TYPE } from './gpgpu-stats';
import {
    GpgpuDispatch,
    isGpgpuDispatchIndirect,
    resolveGpgpuDispatchSize,
} from './gpgpu-config';
import type { GpgpuComputePipeline } from './gpgpu-pipeline';

/** GPGPU 作业绑定。 */
export interface GpgpuJobBinding {
    /** `@group` 索引，默认 0 */
    group?: number;
    bindGroup: GPUBindGroup;
    /** 动态偏移（布局中 `hasDynamicOffset` 的绑定） */
    dynamicOffsets?: readonly number[];
}

/** GPGPU 作业配置。 */
export interface GpgpuJobConfig {
    /** 调试标签 */
    name?: string;
    pipeline: GpgpuComputePipeline;
    /** 绑定组；也可在入队前通过 `setBindings()` 更新 */
    bindings?: GpgpuJobBinding[];
    /** 固定规模（线程组数）或间接参数 */
    dispatch: GpgpuDispatch;
    /** 同帧执行顺序（升序），默认 0 */
    order?: number;
    enabled?: boolean;
}

/**
 * 一次计算分发作业。
 *
 * 只负责把"管线 + 绑定 + 规模"转成 `ComputeDispatchCommand`；
 * 不持有资源所有权（缓冲 / BindGroup 由调用方或 `GpgpuRunner` 管理）。
 *
 * 顺序约定：作业之间的依赖（如"平流 → 压力求解"）依赖**入队顺序**，
 * `GpgpuRunner` 先按 `order` 再按添加顺序排序；WebGPU 会在同一 ComputePass 内
 * 为连续 dispatch 自动插入存储资源屏障。
 */
export class GpgpuJob {
    public readonly name: string;
    public readonly pipeline: GpgpuComputePipeline;
    public enabled: boolean;
    public order: number;

    private _bindings: GpgpuJobBinding[];
    private _dispatch: GpgpuDispatch;
    private _destroyed = false;

    constructor(config: GpgpuJobConfig) {
        this.name = config.name ?? 'GpgpuJob';
        this.pipeline = config.pipeline;
        this._bindings = config.bindings ? config.bindings.slice() : [];
        this._dispatch = config.dispatch;
        this.order = config.order ?? 0;
        this.enabled = config.enabled ?? true;
    }

    public get destroyed(): boolean {
        return this._destroyed;
    }

    public get dispatch(): GpgpuDispatch {
        return this._dispatch;
    }

    public get bindings(): ReadonlyArray<GpgpuJobBinding> {
        return this._bindings;
    }

    /** 更新 dispatch 规模（每帧网格变化时使用） */
    public setDispatch(dispatch: GpgpuDispatch): void {
        this._dispatch = dispatch;
    }

    /** 更新绑定组（Ping-Pong 每帧交换读写侧时使用） */
    public setBindings(bindings: GpgpuJobBinding[]): void {
        this._bindings = bindings.slice();
    }

    /**
     * 入队一次 dispatch。
     * @returns 是否成功入队（禁用/销毁/规模为 0 时返回 false）
     */
    public enqueue(queue: RenderCommandQueue): boolean {
        if (this._destroyed || !this.enabled) return false;
        if (this._bindings.length === 0) return false;

        const bindGroups = this._bindings.map(binding => ({
            group: binding.group ?? 0,
            bindGroup: binding.bindGroup,
            dynamicOffsets: binding.dynamicOffsets,
        }));

        const dispatch = this._dispatch;
        if (isGpgpuDispatchIndirect(dispatch)) {
            queue.enqueueCompute({
                passPriority: PASS_PRIORITY.GPGPU,
                pipeline: this.pipeline.pipeline,
                bindGroups,
                indirect: { buffer: dispatch.buffer, offset: dispatch.offset },
                label: this.name,
            });
            Stats.frameAccumulate(GPGPU_STATS_TYPE.DISPATCH_COUNT);
            return true;
        }

        const size = resolveGpgpuDispatchSize(dispatch);
        if (size.x === 0 || size.y === 0 || size.z === 0) return false;

        queue.enqueueCompute({
            passPriority: PASS_PRIORITY.GPGPU,
            pipeline: this.pipeline.pipeline,
            bindGroups,
            workgroupCountX: size.x,
            workgroupCountY: size.y,
            workgroupCountZ: size.z,
            label: this.name,
        });

        const [wx, wy, wz] = this.pipeline.workgroupSize;
        const groups = size.x * size.y * size.z;
        Stats.frameAccumulate(GPGPU_STATS_TYPE.DISPATCH_COUNT);
        Stats.frameAccumulate(GPGPU_STATS_TYPE.DISPATCH_GROUPS, groups);
        Stats.frameAccumulate(GPGPU_STATS_TYPE.DISPATCH_INVOCATIONS, groups * wx * wy * wz);
        return true;
    }

    public destroy(): void {
        this._destroyed = true;
        this.enabled = false;
    }
}
