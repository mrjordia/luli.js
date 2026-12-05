/**
 * GPGPU（通用 GPU 计算）基础配置。
 *
 * 本模块只放"与具体资源无关"的枚举 / 类型 / 默认值：
 *  - `GPGPU_STAGE`：作业在帧内的提交阶段（首期只用 PRE_RENDER，见 `PHASE-0-BASELINE.md` §6.4）；
 *  - `GPGPU_BUFFER_ACCESS`：计算着色器对缓冲的访问方式，后续映射到 BindGroupLayout 的 `buffer.type`；
 *  - dispatch 规模描述与归一化工具；
 *  - 与设备无关的默认常量。
 *
 * 约定：**不要在模块顶层求值 WebGPU 全局枚举**（如 `GPUBufferUsage`）。
 * 单测运行在 Node（无 GPU 全局）下，任何 GPU 全局只能在函数体内运行时读取。
 */

/** 计算作业在帧内的提交阶段 */
export enum GPGPU_STAGE {
    /** 渲染之前（几何/阴影前）：迭代求解、模拟积分、空间哈希（首期唯一使用） */
    PRE_RENDER = 'pre-render',
    /** 几何之后、后处理之前：需要读取几何/深度结果的屏幕空间计算（预留） */
    POST_GEOMETRY = 'post-geometry',
    /** 后处理之后：帧级统计与回读（预留） */
    POST_RENDER = 'post-render',
}

/** 缓冲在计算着色器中的访问方式 */
export enum GPGPU_BUFFER_ACCESS {
    /** 只读：着色器声明为 `var<storage, read>` */
    READ_ONLY = 'read-only',
    /**
     * 读写：着色器声明为 `var<storage, read_write>`。
     * 注意：同一次 dispatch 内不能把同一缓冲同时按只读和读写绑定，
     * 需要读写旧值的算法必须使用双缓冲（Ping-Pong）。
     */
    READ_WRITE = 'read-write',
}

/** 固定 dispatch 规模（线程组数量，而不是线程数量） */
export interface GpgpuDispatchSize {
    x: number;
    y?: number;
    z?: number;
}

/** 间接 dispatch 参数（由 GPU 写入；16 B：x / y / z / 保留） */
export interface GpgpuDispatchIndirect {
    buffer: GPUBuffer;
    offset?: number;
}

/** dispatch 描述（首期仅使用固定规模；间接形式在 Phase 4 接入） */
export type GpgpuDispatch = GpgpuDispatchSize | GpgpuDispatchIndirect;

/** 默认 workgroup 规模；必须与着色器的 `@workgroup_size` 声明保持一致 */
export const GPGPU_DEFAULT_WORKGROUP_SIZE = 64;

/** WebGPU 对缓冲偏移/大小的最基础对齐（字节） */
export const GPGPU_BUFFER_ALIGNMENT = 4;

/** 间接 dispatch 参数的字节数（`dispatchWorkgroupsIndirect` 要求 4 个 u32） */
export const GPGPU_DISPATCH_INDIRECT_BYTES = 16;

/** 回读在飞请求上限（背压；见 `PHASE-0-BASELINE.md` §6.5） */
export const GPGPU_DEFAULT_MAX_IN_FLIGHT_READBACKS = 3;

/** 判断 dispatch 描述是否为间接形式 */
export function isGpgpuDispatchIndirect(dispatch: GpgpuDispatch): dispatch is GpgpuDispatchIndirect {
    return 'buffer' in dispatch;
}

/** 归一化固定 dispatch 规模：缺省 y / z 视为 1（与 WebGPU 默认参数一致） */
export function resolveGpgpuDispatchSize(size: GpgpuDispatchSize): Required<GpgpuDispatchSize> {
    return { x: size.x, y: size.y ?? 1, z: size.z ?? 1 };
}

/**
 * 计算缓冲的默认用途：`STORAGE | COPY_DST | COPY_SRC`。
 *
 * 惰性求值：Node 单测环境不存在 `GPUBufferUsage` 全局，此时返回 0，
 * 使纯逻辑用例无需伪造 GPU 全局即可运行。
 */
export function defaultComputeBufferUsage(): GPUBufferUsageFlags {
    if (typeof GPUBufferUsage === 'undefined') return 0;
    return GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;
}
