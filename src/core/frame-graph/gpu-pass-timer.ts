import { Nullable } from '../../util/nullable';

/**
 *
 * 设计要点：
 * - **可选能力**：设备未启用 `timestamp-query` 时 `available === false`，所有方法退化为 no-op；
 * - **滞后一帧**：`mapAsync` 是异步的，本帧写入的时间戳在后续帧才能读到（`poll()` 返回上一次结果）；
 * - **固定容量**：每个计时器按 `maxPasses` 预留 query 槽位，避免每帧重建 QuerySet。
 *
 * 用法：
 * ```ts
 * const timer = new GpuPassTimer(device, 16);
 * const writes = timer.writesFor(slot);          // 传给 beginRenderPass
 * timer.resolve(encoder, usedSlots);             // 提交前 resolve + copy
 * const ms = timer.poll();                       // 下一帧读取
 * ```
 * @group 帧图
 */
export class GpuPassTimer {
    private readonly _device: Nullable<GPUDevice>;
    private readonly _maxPasses: number;
    private readonly _length: number;
    private readonly _available: boolean;

    private _querySet: Nullable<GPUQuerySet> = null;
    private _resolveBuffer: Nullable<GPUBuffer> = null;
    private _stagingBuffer: Nullable<GPUBuffer> = null;
    private _pending: Promise<void> | null = null;
    private _latest: Float32Array | null = null;
    private _destroyed = false;

    /**
     * @param device GPU 设备（可为 `null`，此时计时器不可用）
     * @param maxPasses 预留的最大 Pass 数（决定 query 槽位容量），默认 32
     */
    constructor(device: Nullable<GPUDevice>, maxPasses = 32) {
        this._device = device;
        this._maxPasses = Math.max(1, Math.floor(maxPasses));
        this._length = this._maxPasses * 2;
        this._available = GpuPassTimer.isSupported(device);

        if (this._available) {
            try {
                const gpuDevice = device as GPUDevice;
                this._querySet = gpuDevice.createQuerySet({
                    type: 'timestamp',
                    count: this._length,
                });
                const size = this._length * 8;
                this._resolveBuffer = gpuDevice.createBuffer({
                    label: 'frame-graph-timestamp-resolve',
                    size,
                    usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
                });
                this._stagingBuffer = gpuDevice.createBuffer({
                    label: 'frame-graph-timestamp-staging',
                    size,
                    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
                });
            } catch {
                this._releaseBuffers();
            }
        }
    }

    /**
     * 判断设备是否支持 `timestamp-query` 计时。
     * @param device GPU 设备（可为 `null`）
     * @returns 支持返回 `true`
     */
    public static isSupported(device: Nullable<GPUDevice>): boolean {
        return !!device
            && typeof device.createQuerySet === 'function'
            && device.features?.has?.('timestamp-query') === true;
    }

    /** 计时器当前是否可用（已成功创建 query 与回读缓冲）。 */
    public get available(): boolean {
        return this._available
            && !!this._querySet
            && !!this._resolveBuffer
            && !!this._stagingBuffer;
    }

    /** 预留的最大 Pass 数。 */
    public get maxPasses(): number {
        return this._maxPasses;
    }

    /**
     * 最近一次成功回读的每 Pass 毫秒。
     * @returns 按槽位顺序的毫秒数组；尚无结果时为 `null`
     */
    public get latest(): Float32Array | null {
        return this._latest;
    }

    /**
     * 取某个槽位对应的 `timestampWrites`。
     * @param slot 槽位序号（`[0, maxPasses)`）
     * @returns 可传给 `beginRenderPass` 的时间戳写入；不可用 / 越界时为 `undefined`
     */
    public writesFor(slot: number): GPURenderPassTimestampWrites | undefined {
        if (!this.available) return undefined;
        const index = Math.floor(slot);
        if (index < 0 || index >= this._maxPasses) return undefined;
        return {
            querySet: this._querySet!,
            beginningOfPassWriteIndex: index * 2,
            endOfPassWriteIndex: index * 2 + 1,
        };
    }

    /**
     * 在**本帧开始时**回读上一帧的时间戳。
     *
     * 自己创建并提交一个微型编码器（`resolveQuerySet` + `copyBufferToBuffer`），
     * 因此不依赖 `RenderCommandQueue` 内部编码器；上一帧的 query 值此时仍有效
     * （本帧的 Pass 尚未写入）。
     * @param usedSlots 上一帧实际使用的槽位数
     */
    public resolvePrevious(usedSlots: number): void {
        if (!this.available || this._pending || !this._device) return;
        const count = Math.max(0, Math.min(this._maxPasses, Math.floor(usedSlots)));
        if (count === 0) return;

        try {
            const encoder = this._device.createCommandEncoder({
                label: 'frame-graph-timestamp-resolve',
            });
            encoder.resolveQuerySet(this._querySet!, 0, count * 2, this._resolveBuffer!, 0);
            encoder.copyBufferToBuffer(
                this._resolveBuffer!,
                0,
                this._stagingBuffer!,
                0,
                count * 2 * 8
            );
            this._device.queue.submit([encoder.finish()]);
        } catch {
            return;
        }

        const byteLength = count * 2 * 8;
        this._pending = this._stagingBuffer!
            .mapAsync(GPUMapMode.READ, 0, byteLength)
            .then(() => {
                const data = this._stagingBuffer!.getMappedRange(0, byteLength);
                const timestamps = new BigUint64Array(data.slice(0));
                const result = new Float32Array(count);
                for (let i = 0; i < count; i++) {
                    const begin = timestamps[i * 2];
                    const end = timestamps[i * 2 + 1];
                    const delta = end > begin ? end - begin : 0n;
                    result[i] = Number(delta) / 1e6; // 纳秒 → 毫秒
                }
                this._latest = result;
                this._stagingBuffer!.unmap();
            })
            .catch(() => {
                // 设备丢失等：静默降级，`latest` 保持旧值
            })
            .finally(() => {
                this._pending = null;
            });
    }

    /**
     * 在提交前 resolve 时间戳并拷到可读缓冲。
     *
     * @param usedSlots 本帧实际使用的槽位数
     */
    public resolve(encoder: GPUCommandEncoder, usedSlots: number): void {
        if (!this.available || this._pending) return;
        const count = Math.max(0, Math.min(this._maxPasses, Math.floor(usedSlots)));
        if (count === 0) return;

        encoder.resolveQuerySet(this._querySet!, 0, count * 2, this._resolveBuffer!, 0);
        encoder.copyBufferToBuffer(
            this._resolveBuffer!,
            0,
            this._stagingBuffer!,
            0,
            count * 2 * 8
        );

        this._pending = this._stagingBuffer!
            .mapAsync(GPUMapMode.READ, 0, count * 2 * 8)
            .then(() => {
                const data = this._stagingBuffer!.getMappedRange(0, count * 2 * 8);
                const timestamps = new BigUint64Array(data);
                const result = new Float32Array(count);
                for (let i = 0; i < count; i++) {
                    const begin = timestamps[i * 2];
                    const end = timestamps[i * 2 + 1];
                    const delta = end > begin ? end - begin : 0n;
                    // 时间戳单位是纳秒
                    result[i] = Number(delta) / 1e6;
                }
                this._latest = result;
                this._stagingBuffer!.unmap();
            })
            .catch(() => {
                // 设备丢失 / 取消映射等：静默降级
            })
            .finally(() => {
                this._pending = null;
            });
    }

    /**
     * 读取最近一次完成的时间戳（不阻塞）。
     * @returns 每 Pass 毫秒数组；尚无结果时为 `null`
     */
    public poll(): Float32Array | null {
        return this._latest;
    }

    /** 销毁计时资源并清空结果。 */
    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        this._releaseBuffers();
        this._latest = null;
        this._pending = null;
    }

    private _releaseBuffers(): void {
        try { this._querySet?.destroy(); } catch { /* ignore */ }
        try { this._resolveBuffer?.destroy(); } catch { /* ignore */ }
        try { this._stagingBuffer?.destroy(); } catch { /* ignore */ }
        this._querySet = null;
        this._resolveBuffer = null;
        this._stagingBuffer = null;
    }
}
