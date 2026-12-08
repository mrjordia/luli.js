import { Nullable } from '../util/nullable';
import { PASS_PRIORITY } from '../constant';
import { Stats } from '../util/stats';
import { GPUBufferResource } from '../core/resource/gpu-buffer-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import type { RenderCommandQueue } from '../core/render/render-command-queue';
import { GPGPU_DEFAULT_MAX_IN_FLIGHT_READBACKS } from './gpgpu-config';
import type { GpgpuBuffer } from './gpgpu-buffer';
import { GPGPU_STATS_TYPE } from './gpgpu-stats';

const ERROR_PREFIX = '[GpgpuReadback]';

/**
 * 缓冲映射实现。
 * 默认使用 `mapAsync(READ)`；单测可注入同步实现，避免异步断言。
 */
export type GpgpuReadbackMapper = (
    buffer: GPUBuffer,
    byteLength: number
) => ArrayBuffer | Promise<ArrayBuffer>;

/** GPGPU 回读配置。 */
export interface GpgpuReadbackConfig {
    name?: string;
    /** 在飞请求上限（背压）；默认 3 */
    maxInFlight?: number;
    /** 映射实现覆盖（单测注入用） */
    mapper?: GpgpuReadbackMapper;
}

/** GPGPU 回读选项。 */
export interface GpgpuReadbackOptions {
    /** 源缓冲内的字节偏移（4 字节对齐），默认 0 */
    offset?: number;
    /** 读取字节数（4 字节对齐），默认读取到末尾 */
    size?: number;
    /** 结果键：可通过 `latest(key)` 同步取最近一次结果 */
    key?: string;
}

/** GPGPU 回读结果。 */
export interface GpgpuReadbackResult {
    key?: string;
    /** 数据副本（与暂存缓冲已解除映射） */
    data: ArrayBuffer;
    /** 发起请求时记录的帧号 */
    frameId: number;
}

interface PendingReadback {
    source: GpgpuBuffer;
    offset: number;
    size: number;
    key?: string;
    frameId: number;
    enqueued: boolean;
    staging: Nullable<GPUBufferResource>;
    resolve: (result: GpgpuReadbackResult) => void;
    reject: (error: Error) => void;
}

function assertAligned(value: number, label: string): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`${ERROR_PREFIX} ${label} 必须是 >= 0 的整数，收到 ${value}`);
    }
    if (value % 4 !== 0) {
        throw new Error(`${ERROR_PREFIX} ${label} ${value} 必须是 4 的倍数`);
    }
}

function defaultMapper(buffer: GPUBuffer, byteLength: number): Promise<ArrayBuffer> {
    const readMode = typeof GPUMapMode === 'undefined' ? 1 : GPUMapMode.READ;
    return buffer.mapAsync(readMode).then(() => {
        const mapped = buffer.getMappedRange(0, byteLength);
        const copy = mapped.slice(0);
        buffer.unmap();
        return copy;
    });
}

/**
 * GPGPU 回读队列（GPU → CPU）。
 *
 * 使用方式：
 *  ```ts
 *  const result = runner.readback.request(positions, { key: 'positions', size: 64 });
 *  // runner.enqueue(queue) 时入队 copy + 注册 postSubmit 回调
 *  // 后续帧读取：
 *  const latest = runner.readback.latest('positions');
 *  ```
 *
 * 设计要点：
 *  - **不阻塞主循环**：`request()` 只登记；`enqueue()` 编码 `copyBufferToBuffer`；
 *    `submit()` 之后通过 `postSubmitHooks` 发起映射；
 *  - **背压**：在飞请求数受 `maxInFlight` 限制，超出的请求留到后续帧；
 *  - **暂存池**：按字节数分桶复用 `MAP_READ | COPY_DST` 缓冲，映射完成后归还；
 *  - **可注入映射**：默认 `mapAsync`，单测可传同步 mapper。
 *
 * 限制：数据至少延迟 1 帧（`mapAsync` 在提交后异步完成）；设备丢失时在飞请求全部失败。
 */
export class GpgpuReadback {
    public readonly name: string;

    private readonly _maxInFlight: number;
    private readonly _mapper: GpgpuReadbackMapper;
    private readonly _pending: PendingReadback[] = [];
    private readonly _stagingPool = new Map<number, GPUBufferResource[]>();
    private readonly _latest = new Map<string, ArrayBuffer>();
    private _inFlight = 0;
    private _frameId = 0;
    private _destroyed = false;

    constructor(config: GpgpuReadbackConfig = {}) {
        this.name = config.name ?? 'GpgpuReadback';
        this._maxInFlight = Math.max(1, Math.floor(config.maxInFlight ?? GPGPU_DEFAULT_MAX_IN_FLIGHT_READBACKS));
        this._mapper = config.mapper ?? defaultMapper;
    }

    /** 尚未完成的请求数（含等待在飞名额的） */
    public get pendingCount(): number {
        return this._pending.length;
    }

    /** 已提交、等待映射完成的请求数 */
    public get inFlightCount(): number {
        return this._inFlight;
    }

    public get maxInFlight(): number {
        return this._maxInFlight;
    }

    public get destroyed(): boolean {
        return this._destroyed;
    }

    /**
     * 登记一次回读请求。
     * 返回的 Promise 在映射完成后 resolve；`latest(key)` 可同步取最近结果。
     */
    public request(source: GpgpuBuffer, options: GpgpuReadbackOptions = {}): Promise<GpgpuReadbackResult> {
        if (this._destroyed) {
            throw new Error(`${ERROR_PREFIX} ${this.name} 已销毁`);
        }
        if (source.destroyed) {
            throw new Error(`${ERROR_PREFIX} 源缓冲 ${source.name} 已销毁`);
        }

        const offset = options.offset ?? 0;
        const size = options.size ?? source.byteLength - offset;
        assertAligned(offset, 'offset');
        assertAligned(size, 'size');
        if (size <= 0) {
            throw new Error(`${ERROR_PREFIX} 读取字节数必须 > 0，收到 ${size}`);
        }
        if (offset + size > source.byteLength) {
            throw new Error(
                `${ERROR_PREFIX} 读取区间 [${offset}, ${offset + size}) 超出缓冲大小 ${source.byteLength}`
            );
        }

        const frameId = this._frameId;
        return new Promise<GpgpuReadbackResult>((resolve, reject) => {
            this._pending.push({
                source, offset, size, key: options.key, frameId,
                enqueued: false, staging: null, resolve, reject,
            });
            Stats.frameAccumulate(GPGPU_STATS_TYPE.READBACK_REQUESTS);
        });
    }

    /** 最近一次已完成的回读结果（可为 null） */
    public latest(key: string): ArrayBuffer | null {
        return this._latest.get(key) ?? null;
    }

    /**
     * 设备恢复：丢弃暂存池（底层资源由 `ResourceManager` 重建）。
     * 在飞请求保持原状，映射失败会按错误拒绝。
     */
    public recreate(): void {
        for (const pool of this._stagingPool.values()) {
            for (const resource of pool) ResourceManager.instance.release(resource);
        }
        this._stagingPool.clear();
        this._latest.clear();
    }

    /** 由 Runner/系统每帧设置，用于给结果打帧号 */
    public setFrameId(frameId: number): void {
        this._frameId = Math.max(0, Math.floor(frameId));
    }

    /**
     * 把待处理请求转成命令：编码 copy 并注册提交后映射。
     * 超过在飞上限的请求保留到后续帧。
     * @returns 本次入队的请求数
     */
    public enqueue(queue: RenderCommandQueue): number {
        if (this._destroyed) return 0;

        let count = 0;
        for (let i = 0; i < this._pending.length && this._inFlight < this._maxInFlight;) {
            const record = this._pending[i];
            if (record.enqueued) {
                i++;
                continue;
            }

            const source = record.source.gpuBuffer;
            if (!source) {
                this._settleError(record, new Error(`${ERROR_PREFIX} 源缓冲 ${record.source.name} 不可用`));
                continue;
            }

            record.staging = this.acquireStaging(record.size);
            queue.enqueueBufferCopy({
                passPriority: PASS_PRIORITY.GPGPU,
                source,
                destination: record.staging.buffer,
                sourceOffset: record.offset,
                destinationOffset: 0,
                size: record.size,
                label: `${this.name}-copy`,
            });

            record.enqueued = true;
            this._inFlight++;
            count++;
            Stats.frameAccumulate(GPGPU_STATS_TYPE.READBACK_BYTES, record.size);
            Stats.frameAccumulate(GPGPU_STATS_TYPE.READBACK_PENDING);

            queue.postSubmitHooks.push(() => this.mapRecord(record));
        }
        return count;
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;

        const error = new Error(`${ERROR_PREFIX} ${this.name} 已销毁`);
        for (const record of this._pending.slice()) {
            this.removePending(record);
            this.releaseStaging(record.size, record.staging);
            record.staging = null;
            record.reject(error);
        }
        this._inFlight = 0;

        for (const pool of this._stagingPool.values()) {
            for (const resource of pool) ResourceManager.instance.release(resource);
        }
        this._stagingPool.clear();
        this._latest.clear();
    }

    private mapRecord(record: PendingReadback): void {
        if (this._destroyed) {
            this._settleError(record, new Error(`${ERROR_PREFIX} ${this.name} 已销毁`));
            return;
        }
        const staging = record.staging;
        if (!staging) {
            this._settleError(record, new Error(`${ERROR_PREFIX} 暂存缓冲缺失`));
            return;
        }

        let mapped: ArrayBuffer | Promise<ArrayBuffer>;
        try {
            mapped = this._mapper(staging.buffer, record.size);
        } catch (error) {
            this._settleError(record, error as Error);
            return;
        }

        if (mapped instanceof Promise) {
            mapped.then(data => this.settle(record, data)).catch(error => this._settleError(record, error));
        } else {
            this.settle(record, mapped);
        }
    }

    private settle(record: PendingReadback, data: ArrayBuffer): void {
        if (record.key) this._latest.set(record.key, data);
        this.complete(record);
        record.resolve({ key: record.key, data, frameId: record.frameId });
    }

    private _settleError(record: PendingReadback, error: Error): void {
        this.complete(record);
        record.reject(error);
    }

    /** 结算请求：归还暂存、更新在飞计数与统计 */
    private complete(record: PendingReadback): void {
        if (record.enqueued) {
            record.enqueued = false;
            this._inFlight = Math.max(0, this._inFlight - 1);
            Stats.frameAccumulate(GPGPU_STATS_TYPE.READBACK_PENDING, -1);
        }
        this.removePending(record);
        this.releaseStaging(record.size, record.staging);
        record.staging = null;
    }

    private removePending(record: PendingReadback): void {
        const index = this._pending.indexOf(record);
        if (index >= 0) this._pending.splice(index, 1);
    }

    private acquireStaging(size: number): GPUBufferResource {
        const pool = this._stagingPool.get(size);
        while (pool && pool.length > 0) {
            const reused = pool.pop()!;
            if (!reused.destroyed) return reused;
        }
        const usage = typeof GPUBufferUsage === 'undefined'
            ? 0
            : (GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST);
        return new GPUBufferResource({
            label: `${this.name}-staging-${size}`,
            size,
            usage,
        });
    }

    private releaseStaging(size: number, staging: Nullable<GPUBufferResource>): void {
        if (!staging || staging.destroyed) return;
        let pool = this._stagingPool.get(size);
        if (!pool) {
            pool = [];
            this._stagingPool.set(size, pool);
        }
        if (pool.length >= 4) {
            ResourceManager.instance.release(staging);
            return;
        }
        pool.push(staging);
    }
}
