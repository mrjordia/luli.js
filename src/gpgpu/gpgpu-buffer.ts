import { Nullable } from '../util/nullable';
import { UUIDGenerator } from '../util/uuid';
import { DynamicVertexInputSource } from '../geometry/vertex-input-bundle';
import { GPUBufferResource } from '../core/resource/gpu-buffer-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import { GPGPU_BUFFER_ALIGNMENT, defaultComputeBufferUsage } from './gpgpu-config';

const ERROR_PREFIX = '[GpgpuBuffer]';

/** GPGPU 缓冲配置。 */
export interface GpgpuBufferConfig {
    /** 调试标签（会写入 GPUBuffer.label） */
    name?: string;
    /** 单个元素的字节数（必须 > 0 且为 4 的倍数） */
    stride: number;
    /** 初始容量（元素个数），按 2 倍增长；默认取初始数据所需容量，最少 1 */
    capacity?: number;
    /** 完整用途覆盖；省略时为 `STORAGE | COPY_DST | COPY_SRC` */
    usage?: GPUBufferUsageFlags;
    /** 初始数据（可选；长度不得超过 `capacity * stride`，且为 4 字节的倍数） */
    data?: ArrayBufferView;
}

function toBytes(view: ArrayBufferView): Uint8Array {
    return new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
}

function assertStride(stride: number): void {
    if (!Number.isInteger(stride) || stride <= 0) {
        throw new Error(`${ERROR_PREFIX} stride 必须是 > 0 的整数（字节），收到 ${stride}`);
    }
    if (stride % GPGPU_BUFFER_ALIGNMENT !== 0) {
        throw new Error(`${ERROR_PREFIX} stride ${stride} 必须是 ${GPGPU_BUFFER_ALIGNMENT} B 的倍数`);
    }
}

/**
 * 通用计算缓冲（CPU 后备 + GPU storage 缓冲）。
 *
 * 设计要点（沿用 `particle-buffer.ts` 的成熟范式，去掉粒子领域语义）：
 *  - **惰性创建**：构造不动 GPU；首次访问 `gpuBuffer` / `getSource()` / `revision` 或存在 GPU 资源时写入才创建；
 *  - **CPU 后备即重建数据源**：容量增长与设备丢失恢复都由后备数组整块回放；
 *  - **2 倍扩容**：扩容只替换 `GPUBuffer`，`stride` / 顶点布局不变，不触发管线重建；
 *  - **revision**：底层 `GPUBuffer` 对象变化（扩容 / 设备恢复 / 手动 recreate）即自增，供 BindGroup 缓存失效；
 *  - **零依赖消费**：`getSource()` 直接满足 `DynamicVertexInputSource`，可挂到
 *    `VertexInputBundle.addDynamicEntry()` 做 GPU 驱动实例化。
 *
 * 限制：不做脏区跟踪（每次 `write` 立即上传）；GPU 侧写入的内容不会回写到 CPU 后备，
 * 因此设备丢失后 GPU 计算结果是零值（需由作业首帧重新初始化，与 GPU 粒子后端一致）。
 */
export class GpgpuBuffer {
    public readonly id = UUIDGenerator.generate();
    public readonly name: string;
    public readonly stride: number;

    private readonly _usage?: GPUBufferUsageFlags;
    private _backing: Uint8Array;
    private _capacity: number;
    private _res: Nullable<GPUBufferResource> = null;
    private _trackedBuffer: Nullable<GPUBuffer> = null;
    private _revision = 0;
    private _destroyed = false;

    constructor(config: GpgpuBufferConfig) {
        assertStride(config.stride);
        this.name = config.name ?? 'GpgpuBuffer';
        this.stride = config.stride;
        this._usage = config.usage;

        const data = config.data;
        if (data && data.byteLength % GPGPU_BUFFER_ALIGNMENT !== 0) {
            throw new Error(
                `${ERROR_PREFIX} 初始数据长度 ${data.byteLength} B 必须是 ${GPGPU_BUFFER_ALIGNMENT} B 的倍数`
            );
        }

        const requiredCapacity = data ? Math.ceil(data.byteLength / this.stride) : 1;
        const capacity = Math.max(1, Math.floor(config.capacity ?? requiredCapacity));
        if (data && data.byteLength > capacity * this.stride) {
            throw new Error(
                `${ERROR_PREFIX} 初始数据 ${data.byteLength} B 超过容量 ${capacity * this.stride} B`
            );
        }

        this._capacity = capacity;
        this._backing = new Uint8Array(capacity * this.stride);
        if (data) this._backing.set(toBytes(data), 0);
    }

    /** 容量（元素个数） */
    public get capacity(): number {
        return this._capacity;
    }

    /** 缓冲总字节数 */
    public get byteLength(): number {
        return this._capacity * this.stride;
    }

    /** CPU 后备数组（只读语义；供调试与 CPU 参考实现读取，修改请走 `write`） */
    public get bytes(): Uint8Array {
        return this._backing;
    }

    /** 是否已销毁 */
    public get destroyed(): boolean {
        return this._destroyed;
    }

    /** 底层 GPUBuffer（惰性创建；销毁后为 null） */
    public get gpuBuffer(): Nullable<GPUBuffer> {
        if (this._destroyed) return null;
        if (!this._res) this._ensureResource();
        return this._res!.buffer;
    }

    /** 资源版本号：底层 GPUBuffer 变化即自增 */
    public get revision(): number {
        const buffer = this.gpuBuffer;
        if (buffer !== this._trackedBuffer) {
            this._trackedBuffer = buffer;
            this._revision++;
        }
        return this._revision;
    }

    /** 顶点输入源（扩容 / 设备恢复后始终返回最新缓冲） */
    public getSource(): DynamicVertexInputSource {
        return { gpuBuffer: this.gpuBuffer, byteLength: this.byteLength };
    }

    /**
     * 写入一段数据。
     * @param data 数据视图（byteLength 必须为 4 的倍数）
     * @param elementOffset 目标元素偏移（按 `stride` 换算成字节偏移）
     */
    public write(data: ArrayBufferView, elementOffset: number = 0): void {
        this.assertAlive();
        if (data.byteLength === 0) return;
        if (data.byteLength % GPGPU_BUFFER_ALIGNMENT !== 0) {
            throw new Error(
                `${ERROR_PREFIX} 写入长度 ${data.byteLength} B 必须是 ${GPGPU_BUFFER_ALIGNMENT} B 的倍数`
            );
        }
        if (!Number.isInteger(elementOffset) || elementOffset < 0) {
            throw new Error(`${ERROR_PREFIX} elementOffset 必须是 >= 0 的整数，收到 ${elementOffset}`);
        }

        const byteOffset = elementOffset * this.stride;
        const end = byteOffset + data.byteLength;
        if (end > this.byteLength) {
            throw new Error(
                `${ERROR_PREFIX} ${this.name} 写入越界：需要 ${end} B，容量 ${this.byteLength} B；` +
                `请先 reserve(${Math.ceil(end / this.stride)})`
            );
        }

        this._backing.set(toBytes(data), byteOffset);
        if (!this._res) return;

        this._res.write(data, byteOffset);
        // 保持 CPU 后备数组为唯一回放源（整块写入时 write 会把数据源指向调用方视图）
        this._res.setSourceData(this._backing);
    }

    /**
     * 确保容量不小于 `minCapacity`；不足时按 2 倍增长。
     * 扩容保留已有数据；若 GPU 缓冲已创建，则立即按新容量重建（布局不变，管线无需重建）。
     */
    public reserve(minCapacity: number): void {
        this.assertAlive();
        if (!Number.isFinite(minCapacity) || minCapacity <= this._capacity) return;

        let capacity = this._capacity;
        while (capacity < minCapacity) capacity *= 2;

        const next = new Uint8Array(capacity * this.stride);
        next.set(this._backing);
        this._backing = next;
        this._capacity = capacity;

        if (this._res) {
            const previous = this._res;
            this._res = null;
            ResourceManager.instance.release(previous);
            // 已创建过：立即按新容量重建，保证本帧 gather 读到新缓冲
            this._ensureResource();
        }
    }

    /** 手动重建底层缓冲并整块回放后备数据（设备丢失恢复由 ResourceManager 统一驱动） */
    public recreate(): void {
        this.assertAlive();
        if (!this._res) return;
        this._res.setSourceData(this._backing);
        this._res.recreate();
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        if (this._res) {
            ResourceManager.instance.release(this._res);
            this._res = null;
        }
        this._trackedBuffer = null;
    }

    /**
     * 解析创建用途。
     * 子类（如间接参数缓冲）可追加用途；始终补齐 `COPY_DST`，保证 CPU 写入路径可用。
     */
    protected resolveUsage(): GPUBufferUsageFlags {
        const base = this._usage ?? defaultComputeBufferUsage();
        const copyDst = typeof GPUBufferUsage === 'undefined' ? 0 : GPUBufferUsage.COPY_DST;
        return base | copyDst;
    }

    private _ensureResource(): void {
        this.assertAlive();
        if (this._res) return;
        this._res = new GPUBufferResource({
            label: this.name,
            size: this.byteLength,
            usage: this.resolveUsage(),
        }, this._backing);
        // 后备数组是唯一回放源
        this._res.setSourceData(this._backing);
    }

    private assertAlive(): void {
        if (this._destroyed) throw new Error(`${ERROR_PREFIX} ${this.name} 已销毁`);
    }
}

