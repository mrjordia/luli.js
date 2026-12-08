import { GPGPU_DISPATCH_INDIRECT_BYTES } from './gpgpu-config';
import { GpgpuBuffer, GpgpuBufferConfig } from './gpgpu-buffer';

const ERROR_PREFIX = '[GpgpuIndirect]';

/**
 * 间接参数缓冲配置（只允许配置名称 / 用途；布局固定为 1 个 16B 元素）。
 * @group GPGPU
 */
export type GpgpuIndirectArgsConfig = Omit<GpgpuBufferConfig, 'stride' | 'capacity' | 'data'>;

/**
 * 间接 dispatch 参数缓冲（`dispatchWorkgroupsIndirect`）。
 *
 * 布局与 WebGPU 规范一致，16 B、4 个 u32：`x / y / z / 保留`。
 * 用途：
 *  - CPU 写入固定规模（`setDispatchSize`）；
 *  - 或由计算着色器写入（`COPY_SRC`/`STORAGE`），实现"由 GPU 决定工作量"。
 *
 * 创建用途 = 基类默认用途 + `INDIRECT`（惰性求值，Node 单测环境无 `GPUBufferUsage` 全局）。
 * @group GPGPU
 */
export class GpgpuIndirectArgs extends GpgpuBuffer {
    /**
     * @param config 配置（名称 / 用途；stride 与 capacity 固定，不可覆盖）
     */
    constructor(config: GpgpuIndirectArgsConfig = {}) {
        super({
            ...config,
            name: config.name ?? 'GpgpuIndirectArgs',
            stride: GPGPU_DISPATCH_INDIRECT_BYTES,
            capacity: 1,
        });
    }

    /**
     * 写入 dispatch 组数（x / y / z；第 4 个 u32 保留为 0）。
     * @param x X 轴工作组数
     * @param y Y 轴工作组数，默认 1
     * @param z Z 轴工作组数，默认 1
     * @throws 组数非 `>= 0` 的整数时抛出
     */
    public setDispatchSize(x: number, y: number = 1, z: number = 1): void {
        assertDispatchAxis(x, 'X');
        assertDispatchAxis(y, 'Y');
        assertDispatchAxis(z, 'Z');
        this.write(new Uint32Array([x, y, z, 0]), 0);
    }

    /** 基类默认用途叠加 `INDIRECT`（惰性求值，兼容无 `GPUBufferUsage` 的环境）。 */
    protected override resolveUsage(): GPUBufferUsageFlags {
        const indirect = typeof GPUBufferUsage === 'undefined' ? 0 : GPUBufferUsage.INDIRECT;
        return super.resolveUsage() | indirect;
    }
}

function assertDispatchAxis(value: number, axis: 'X' | 'Y' | 'Z'): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`${ERROR_PREFIX} dispatch ${axis} 轴组数必须是 >= 0 的整数，收到 ${value}`);
    }
}
