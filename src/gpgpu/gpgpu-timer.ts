import { Nullable } from '../util/nullable';
import { getGPUDevice } from '../core/gpu-device-provider';
import { GPUBufferResource } from '../core/resource/gpu-buffer-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import type { RenderCommandQueue } from '../core/render/render-command-queue';

const ERROR_PREFIX = '[GpgpuTimer]';
/** 2 个 u64 时间戳 */
const TIMESTAMP_BYTES = 16;

/** GPGPU 时间戳读取函数。 */
export type GpgpuTimestampReader = (
    buffer: GPUBuffer,
    byteLength: number
) => BigUint64Array | Promise<BigUint64Array>;

/** GPGPU 计时器配置。 */
export interface GpgpuTimerConfig {
    name?: string;
    /** 时间戳读取实现（单测注入同步实现；默认 mapAsync） */
    reader?: GpgpuTimestampReader;
}

/** 设备是否支持 `timestamp-query`（未注入设备时返回 false） */
export function isTimestampQuerySupported(device?: Pick<GPUDevice, 'features'>): boolean {
    let target: Nullable<Pick<GPUDevice, 'features'>> = device;
    if (!target) {
        try {
            target = getGPUDevice();
        } catch {
            return false;
        }
    }
    const features = target.features as unknown as { has?: (name: string) => boolean } | undefined;
    return !!features?.has?.('timestamp-query');
}

function defaultReader(buffer: GPUBuffer, byteLength: number): Promise<BigUint64Array> {
    const readMode = typeof GPUMapMode === 'undefined' ? 1 : GPUMapMode.READ;
    return buffer.mapAsync(readMode, 0, byteLength).then(() => {
        const data = new BigUint64Array(buffer.getMappedRange(0, byteLength).slice(0));
        buffer.unmap();
        return data;
    });
}

/**
 * GPGPU GPU 计时（`timestamp-query`）。
 *
 * 使用前提：`Engine.Create({ requiredFeatures: ['timestamp-query'] })`。
 *
 * 机制：
 *  - `attach(queue)` 向队列注入 `computeTiming`，`submit()` 在 `beginComputePass` 写入首尾时间戳，
 *    随后 `resolveQuerySet` + `copyBufferToBuffer` 到暂存；
 *  - `submit()` 完成后回调发起映射，换算为毫秒写入 `latestMs`；
 *  - 映射未完成时跳过本帧（背压），结果允许跳帧。
 *
 * 说明：计时覆盖"本帧整个 ComputePass"（所有 dispatch 之和），不区分单个作业。
 */
export class GpgpuTimer {
    public readonly name: string;

    private readonly _reader: GpgpuTimestampReader;
    private _querySet: Nullable<GPUQuerySet> = null;
    private _resolve: Nullable<GPUBufferResource> = null;
    private _staging: Nullable<GPUBufferResource> = null;
    private _queue: Nullable<RenderCommandQueue> = null;
    private _latestMs: number | null = null;
    private _mapping = false;
    private _destroyed = false;

    constructor(config: GpgpuTimerConfig = {}) {
        this.name = config.name ?? 'GpgpuTimer';
        this._reader = config.reader ?? defaultReader;
    }

    /** 最近一次测量结果（毫秒；尚未测得为 null） */
    public get latestMs(): number | null {
        return this._latestMs;
    }

    public get attached(): boolean {
        return this._queue !== null;
    }

    public get destroyed(): boolean {
        return this._destroyed;
    }

    /** 当前设备是否支持 timestamp-query */
    public get supported(): boolean {
        return isTimestampQuerySupported();
    }

    /** 挂到视口队列（跨帧保持；无需每帧调用） */
    public attach(queue: RenderCommandQueue): void {
        if (this._destroyed) throw new Error(`${ERROR_PREFIX} ${this.name} 已销毁`);
        this.ensureResources();
        this._queue = queue;
        queue.computeTiming = {
            timestampWrites: {
                querySet: this._querySet!,
                beginningOfPassWriteIndex: 0,
                endOfPassWriteIndex: 1,
            },
            querySet: this._querySet!,
            resolveBuffer: this._resolve!.buffer,
            stagingBuffer: this._staging!.buffer,
            onSubmitted: () => this.read(),
        };
    }

    public detach(queue: RenderCommandQueue): void {
        if (this._queue === queue) this._queue = null;
        if (queue.computeTiming) queue.computeTiming = null;
    }

    /** 设备恢复：重建查询集与缓冲，并保持原队列挂载 */
    public recreate(): void {
        if (this._destroyed) return;
        const queue = this._queue;
        this.releaseResources();
        if (queue) this.attach(queue);
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        if (this._queue) {
            this._queue.computeTiming = null;
            this._queue = null;
        }
        this.releaseResources();
    }

    private ensureResources(): void {
        if (this._querySet) return;

        const device = getGPUDevice();
        if (!isTimestampQuerySupported(device)) {
            throw new Error(
                `${ERROR_PREFIX} 设备未启用 timestamp-query；` +
                `请使用 Engine.Create({ requiredFeatures: ['timestamp-query'] })`
            );
        }
        if (typeof GPUBufferUsage === 'undefined') {
            throw new Error(`${ERROR_PREFIX} 缺少 GPUBufferUsage 全局（非 WebGPU 环境）`);
        }

        this._querySet = device.createQuerySet({ label: `${this.name}-query`, type: 'timestamp', count: 2 });
        this._resolve = new GPUBufferResource({
            label: `${this.name}-resolve`,
            size: TIMESTAMP_BYTES,
            usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
        });
        this._staging = new GPUBufferResource({
            label: `${this.name}-staging`,
            size: TIMESTAMP_BYTES,
            usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
        });
    }

    private read(): void {
        if (this._destroyed || this._mapping || !this._staging) return;
        this._mapping = true;

        let result: BigUint64Array | Promise<BigUint64Array>;
        try {
            result = this._reader(this._staging.buffer, TIMESTAMP_BYTES);
        } catch {
            this._mapping = false;
            return;
        }

        if (result instanceof Promise) {
            result
                .then(data => {
                    this.apply(data);
                    this._mapping = false;
                })
                .catch(() => {
                    this._mapping = false;
                });
        } else {
            this.apply(result);
            this._mapping = false;
        }
    }

    private apply(data: BigUint64Array): void {
        if (data.length < 2) return;
        const begin = data[0];
        const end = data[1];
        if (end < begin) return;
        this._latestMs = Number(end - begin) / 1e6;
    }

    private releaseResources(): void {
        this._querySet?.destroy();
        this._querySet = null;
        if (this._resolve) {
            ResourceManager.instance.release(this._resolve);
            this._resolve = null;
        }
        if (this._staging) {
            ResourceManager.instance.release(this._staging);
            this._staging = null;
        }
    }
}
