import { DynamicVertexInputSource } from '../geometry/vertex-input-bundle';
import { GpgpuBuffer, GpgpuBufferConfig } from './gpgpu-buffer';

/**
 * Ping-Pong 配置（不接收初始数据；初始状态请写入 `write` 或 `read` 侧）。
 * @group GPGPU
 */
export type GpgpuPingPongConfig = Omit<GpgpuBufferConfig, 'data'>;

/**
 * 双缓冲（Ping-Pong）。
 *
 * 存在理由：同一 dispatch 内，同一缓冲不能既按 `read` 又按 `read_write` 绑定；
 * 迭代求解（Jacobi 压力、波动方程、FFT 蝶形）必须"A 读 B 写"，随后交换。
 *
 * 使用约定：
 *  ```ts
 *  const solver = new GpgpuPingPong({ stride: 4, capacity: cells });
 *  // 每次迭代：bindings 用 solver.read（只读）+ solver.write（读写）
 *  // dispatch 提交后：solver.swap();
 *  ```
 * `swap()` 之后，`read` 指向刚写入的结果，下一次迭代自然形成交替。
 * @group GPGPU
 */
export class GpgpuPingPong {
    /** 名称（用于两侧缓冲命名 `<name>-a` / `<name>-b`）。 */
    public readonly name: string;

    private readonly _buffers: [GpgpuBuffer, GpgpuBuffer];
    private _front = 0;

    /**
     * @param config 配置（stride / capacity / usage 等；不含初始 data）
     */
    constructor(config: GpgpuPingPongConfig) {
        const name = config.name ?? 'GpgpuPingPong';
        this.name = name;
        this._buffers = [
            new GpgpuBuffer({ ...config, name: `${name}-a` }),
            new GpgpuBuffer({ ...config, name: `${name}-b` }),
        ];
    }

    /** 当前读取侧（上一次迭代的结果） */
    public get read(): GpgpuBuffer {
        return this._buffers[this._front];
    }

    /** 当前写入侧（本次迭代的输出目标） */
    public get write(): GpgpuBuffer {
        return this._buffers[this._front ^ 1];
    }

    /** 缓冲区对（下标 0/1，便于按需指定 binding） */
    public get buffers(): readonly [GpgpuBuffer, GpgpuBuffer] {
        return this._buffers;
    }

    /** 当前读取侧下标（0 或 1） */
    public get frontIndex(): number {
        return this._front;
    }

    /** 单侧容量（元素数）。 */
    public get capacity(): number {
        return this.read.capacity;
    }

    /** 单元素字节长度。 */
    public get stride(): number {
        return this.read.stride;
    }

    /** 是否已销毁。 */
    public get destroyed(): boolean {
        return this.read.destroyed;
    }

    /** 交换读写两侧（一次 dispatch 提交后调用） */
    public swap(): void {
        this._front ^= 1;
    }

    /** 两侧同步扩容 */
    public reserve(minCapacity: number): void {
        this._buffers[0].reserve(minCapacity);
        this._buffers[1].reserve(minCapacity);
    }

    /** 两侧同步重建（设备恢复演练） */
    public recreate(): void {
        this._buffers[0].recreate();
        this._buffers[1].recreate();
    }

    /** 顶点输入源：取读取侧（便于把求解结果直接作为实例数据绘制） */
    public getSource(): DynamicVertexInputSource {
        return this.read.getSource();
    }

    /** 销毁两侧缓冲。 */
    public destroy(): void {
        this._buffers[0].destroy();
        this._buffers[1].destroy();
    }
}
