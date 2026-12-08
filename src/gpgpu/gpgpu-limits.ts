import { Nullable } from '../util/nullable';
import { GPGPU_BUFFER_ALIGNMENT, GpgpuDispatchSize, resolveGpgpuDispatchSize } from './gpgpu-config';

/**
 * 统一错误前缀，便于在控制台检索由 GPGPU 能力校验抛出的错误。
 * @group GPGPU
 */
export const GPGPU_ERROR_PREFIX = '[GpgpuLimits]';

/**
 * 首期需要校验的设备限额子集（全部来自运行时 `device.limits`）。
 * 只收录与"计算"直接相关的项；图形侧限额仍由各自的渲染路径负责。
 * @group GPGPU
 */
export interface GpgpuLimitsSnapshot {
    /** 单个 workgroup 的调用总数上限 */
    maxComputeInvocationsPerWorkgroup: number;
    /** workgroup X / Y / Z 轴规模上限 */
    maxComputeWorkgroupSizeX: number;
    maxComputeWorkgroupSizeY: number;
    maxComputeWorkgroupSizeZ: number;
    /** workgroup 共享内存上限（字节） */
    maxComputeWorkgroupStorageSize: number;
    /** 单维度 dispatch 的线程组数量上限 */
    maxComputeWorkgroupsPerDimension: number;
    /** 单个 ShaderStage 可绑定的 storage 缓冲数量上限 */
    maxStorageBuffersPerShaderStage: number;
    /** 单个 storage 缓冲绑定的字节上限 */
    maxStorageBufferBindingSize: number;
    /** 单个 ShaderStage 可绑定的 storage 纹理数量上限 */
    maxStorageTexturesPerShaderStage: number;
    /** storage 缓冲动态偏移的对齐要求（字节） */
    minStorageBufferOffsetAlignment: number;
    /** uniform 缓冲动态偏移的对齐要求（字节） */
    minUniformBufferOffsetAlignment: number;
    /** 单个 uniform 缓冲绑定的字节上限 */
    maxUniformBufferBindingSize: number;
    /** 单个缓冲的创建上限（字节） */
    maxBufferSize: number;
}

/**
 * W3C WebGPU 规范的默认限额。
 *
 * 作用：
 *  - `device.limits` 缺字段（旧实现 / 单测 mock）时回退；
 *  - 纯函数单测无需真实设备即可覆盖边界；
 * @group GPGPU
 */
export const GPGPU_DEFAULT_LIMITS: Readonly<GpgpuLimitsSnapshot> = Object.freeze({
    maxComputeInvocationsPerWorkgroup: 256,
    maxComputeWorkgroupSizeX: 256,
    maxComputeWorkgroupSizeY: 256,
    maxComputeWorkgroupSizeZ: 64,
    maxComputeWorkgroupStorageSize: 16384,
    maxComputeWorkgroupsPerDimension: 65535,
    maxStorageBuffersPerShaderStage: 8,
    maxStorageBufferBindingSize: 134217728,
    maxStorageTexturesPerShaderStage: 4,
    minStorageBufferOffsetAlignment: 256,
    minUniformBufferOffsetAlignment: 256,
    maxUniformBufferBindingSize: 65536,
    maxBufferSize: 268435456,
});

const LIMIT_KEYS = Object.keys(GPGPU_DEFAULT_LIMITS) as Array<keyof GpgpuLimitsSnapshot>;

/**
 * 可用于 storage 纹理的核心格式白名单。
 *
 * `bgra8unorm` 需要 `bgra8unorm-storage` 特性，未列入；
 * 若业务确需，应在 `Engine.Create` 申请该特性后显式扩展本集合。
 * @group GPGPU
 */
export const GPGPU_STORAGE_TEXTURE_FORMATS: ReadonlySet<GPUTextureFormat> = new Set<GPUTextureFormat>([
    'rgba8unorm', 'rgba8snorm', 'rgba8uint', 'rgba8sint',
    'rgba16uint', 'rgba16sint', 'rgba16float',
    'r32uint', 'r32sint', 'r32float',
    'rg32uint', 'rg32sint', 'rg32float',
    'rgba32uint', 'rgba32sint', 'rgba32float',
]);

const STORAGE_TEXTURE_FORMAT_LIST = Array.from(GPGPU_STORAGE_TEXTURE_FORMATS).join(', ');

/**
 * 判断是否为可用的 storage 纹理格式（核心规范范围）。
 * @param format 纹理格式
 * @returns 可用返回 `true`
 * @group GPGPU
 */
export function isStorageTextureFormat(format: GPUTextureFormat): boolean {
    return GPGPU_STORAGE_TEXTURE_FORMATS.has(format);
}

/**
 * 合并设备限额与规范默认值。
 * 非有限数、非正数一律回退默认值，避免上游 mock 或字段缺失把非法值带进校验。
 */
function normalizeLimits(overrides?: Partial<GpgpuLimitsSnapshot>): GpgpuLimitsSnapshot {
    const values: GpgpuLimitsSnapshot = { ...GPGPU_DEFAULT_LIMITS };
    if (!overrides) return Object.freeze(values);

    for (const key of LIMIT_KEYS) {
        const candidate = overrides[key];
        if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0) {
            values[key] = Math.floor(candidate);
        }
    }
    return Object.freeze(values);
}

function assertWorkgroupAxis(value: number, axis: 'X' | 'Y' | 'Z'): void {
    if (!Number.isInteger(value) || value < 1) {
        throw new Error(`${GPGPU_ERROR_PREFIX} workgroup ${axis} 轴规模必须是 >= 1 的整数，收到 ${value}`);
    }
}

function assertNonNegativeInteger(value: number, label: string): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`${GPGPU_ERROR_PREFIX} ${label} 必须是 >= 0 的整数，收到 ${value}`);
    }
}

/**
 * GPGPU 能力校验入口。
 *
 * 设计要点：
 *  - 纯逻辑、无设备依赖：`resolve()` 可脱离 WebGPU 运行（单测友好）；
 *  - 只做"创建前的快速失败"，把 WebGPU 的延迟校验错误提前成可读的中文异常；
 *  - 所有错误信息以 `[GpgpuLimits]` 开头，便于业务侧统一捕获与上报。
 * @group GPGPU
 */
export class GpgpuLimits {
    private readonly _values: GpgpuLimitsSnapshot;

    private constructor(values: GpgpuLimitsSnapshot) {
        this._values = values;
    }

    /**
     * 以规范默认值为底，叠加显式覆盖（非法覆盖会被忽略）。
     * @param overrides 覆盖项
     * @returns 新的限额实例
     */
    public static resolve(overrides?: Partial<GpgpuLimitsSnapshot>): GpgpuLimits {
        return new GpgpuLimits(normalizeLimits(overrides));
    }

    /**
     * 读取真实设备限额；设备缺失或字段缺失时回退规范默认值。
     * @param device 设备（可空）
     * @returns 限额实例
     */
    public static fromDevice(device?: Nullable<Pick<GPUDevice, 'limits'>>): GpgpuLimits {
        const raw = device?.limits as unknown as
            Partial<Record<keyof GpgpuLimitsSnapshot, unknown>> | undefined;
        return new GpgpuLimits(normalizeLimits(raw as Partial<GpgpuLimitsSnapshot> | undefined));
    }

    /** 当前生效的限额快照（只读） */
    public get values(): Readonly<GpgpuLimitsSnapshot> {
        return this._values;
    }

    /**
     * 校验 workgroup 规模（三轴线程数）。
     *
     * @remarks
     * workgroup 规模无法从 `GPUComputePipeline` 反查，调用方必须与着色器中的 `@workgroup_size` 声明保持一致。
     * @param x X 轴线程数
     * @param y Y 轴线程数，默认 1
     * @param z Z 轴线程数，默认 1
     * @throws 任一轴或总调用数超限时抛出
     */
    public validateWorkgroupSize(x: number, y: number = 1, z: number = 1): void {
        const limits = this._values;
        assertWorkgroupAxis(x, 'X');
        assertWorkgroupAxis(y, 'Y');
        assertWorkgroupAxis(z, 'Z');

        if (x > limits.maxComputeWorkgroupSizeX) {
            throw new Error(`${GPGPU_ERROR_PREFIX} workgroup X 轴规模 ${x} 超过上限 ${limits.maxComputeWorkgroupSizeX}`);
        }
        if (y > limits.maxComputeWorkgroupSizeY) {
            throw new Error(`${GPGPU_ERROR_PREFIX} workgroup Y 轴规模 ${y} 超过上限 ${limits.maxComputeWorkgroupSizeY}`);
        }
        if (z > limits.maxComputeWorkgroupSizeZ) {
            throw new Error(`${GPGPU_ERROR_PREFIX} workgroup Z 轴规模 ${z} 超过上限 ${limits.maxComputeWorkgroupSizeZ}`);
        }

        const total = x * y * z;
        if (total > limits.maxComputeInvocationsPerWorkgroup) {
            throw new Error(
                `${GPGPU_ERROR_PREFIX} workgroup 总调用数 ${total} 超过上限 ${limits.maxComputeInvocationsPerWorkgroup}`
            );
        }
    }

    /**
     * 校验 workgroup 共享内存占用（字节）。
     * @param bytes 占用字节数
     * @throws 超过上限时抛出
     */
    public validateWorkgroupStorage(bytes: number): void {
        assertNonNegativeInteger(bytes, 'workgroup 共享内存（字节）');
        const limit = this._values.maxComputeWorkgroupStorageSize;
        if (bytes > limit) {
            throw new Error(`${GPGPU_ERROR_PREFIX} workgroup 共享内存 ${bytes} B 超过上限 ${limit} B`);
        }
    }

    /**
     * 校验 dispatch 的线程组数量。
     *
     * @remarks
     * 允许 0（等价于本帧跳过该作业）；缺省 y / z 视为 1。
     * @param size dispatch 组数（固定或间接）
     * @throws 任一轴超限时抛出
     */
    public validateDispatchSize(size: GpgpuDispatchSize): void {
        const { x, y, z } = resolveGpgpuDispatchSize(size);
        const limit = this._values.maxComputeWorkgroupsPerDimension;
        assertNonNegativeInteger(x, 'dispatch X 轴组数');
        assertNonNegativeInteger(y, 'dispatch Y 轴组数');
        assertNonNegativeInteger(z, 'dispatch Z 轴组数');

        if (x > limit) {
            throw new Error(`${GPGPU_ERROR_PREFIX} dispatch X 轴组数 ${x} 超过上限 ${limit}`);
        }
        if (y > limit) {
            throw new Error(`${GPGPU_ERROR_PREFIX} dispatch Y 轴组数 ${y} 超过上限 ${limit}`);
        }
        if (z > limit) {
            throw new Error(`${GPGPU_ERROR_PREFIX} dispatch Z 轴组数 ${z} 超过上限 ${limit}`);
        }
    }

    /**
     * 校验单个 storage 缓冲绑定。
     * @param byteSize 绑定字节数（必须 > 0 且为 4 的倍数）
     * @param dynamicOffset 动态偏移（可选；必须是 `minStorageBufferOffsetAlignment` 的倍数）
     */
    public validateStorageBufferBinding(byteSize: number, dynamicOffset?: number): void {
        if (!Number.isInteger(byteSize) || byteSize <= 0) {
            throw new Error(`${GPGPU_ERROR_PREFIX} storage 缓冲绑定大小必须是 > 0 的整数（字节），收到 ${byteSize}`);
        }
        if (byteSize % GPGPU_BUFFER_ALIGNMENT !== 0) {
            throw new Error(
                `${GPGPU_ERROR_PREFIX} storage 缓冲绑定大小 ${byteSize} B 必须是 ${GPGPU_BUFFER_ALIGNMENT} B 的倍数`
            );
        }

        const maxBinding = this._values.maxStorageBufferBindingSize;
        if (byteSize > maxBinding) {
            throw new Error(
                `${GPGPU_ERROR_PREFIX} storage 缓冲绑定大小 ${byteSize} B 超过上限 ${maxBinding} B（${Math.floor(maxBinding / (1024 * 1024))} MiB）`
            );
        }

        if (dynamicOffset !== undefined) {
            const alignment = this._values.minStorageBufferOffsetAlignment;
            if (!Number.isInteger(dynamicOffset) || dynamicOffset < 0) {
                throw new Error(`${GPGPU_ERROR_PREFIX} storage 动态偏移必须是 >= 0 的整数，收到 ${dynamicOffset}`);
            }
            if (dynamicOffset % alignment !== 0) {
                throw new Error(
                    `${GPGPU_ERROR_PREFIX} storage 动态偏移 ${dynamicOffset} 必须是 ${alignment} 的倍数`
                );
            }
        }
    }

    /**
     * 校验单个 ShaderStage 的 storage 缓冲绑定数量。
     * @param count 绑定数量
     * @throws 超过上限时抛出
     */
    public validateStorageBufferCount(count: number): void {
        assertNonNegativeInteger(count, 'storage 缓冲绑定数量');
        const limit = this._values.maxStorageBuffersPerShaderStage;
        if (count > limit) {
            throw new Error(`${GPGPU_ERROR_PREFIX} storage 缓冲绑定数 ${count} 超过单 ShaderStage 上限 ${limit}`);
        }
    }

    /**
     * 校验单个 ShaderStage 的 storage 纹理绑定数量。
     * @param count 绑定数量
     * @throws 超过上限时抛出
     */
    public validateStorageTextureCount(count: number): void {
        assertNonNegativeInteger(count, 'storage 纹理绑定数量');
        const limit = this._values.maxStorageTexturesPerShaderStage;
        if (count > limit) {
            throw new Error(`${GPGPU_ERROR_PREFIX} storage 纹理绑定数 ${count} 超过单 ShaderStage 上限 ${limit}`);
        }
    }

    /**
     * 校验 uniform 缓冲绑定大小（> 0、4 字节对齐、≤ 单绑定上限）。
     * @param byteSize 绑定字节数
     * @throws 非法或超限时抛出
     */
    public validateUniformBufferBinding(byteSize: number): void {
        if (!Number.isInteger(byteSize) || byteSize <= 0) {
            throw new Error(`${GPGPU_ERROR_PREFIX} uniform 缓冲绑定大小必须是 > 0 的整数（字节），收到 ${byteSize}`);
        }
        if (byteSize % GPGPU_BUFFER_ALIGNMENT !== 0) {
            throw new Error(
                `${GPGPU_ERROR_PREFIX} uniform 缓冲绑定大小 ${byteSize} B 必须是 ${GPGPU_BUFFER_ALIGNMENT} B 的倍数`
            );
        }
        const limit = this._values.maxUniformBufferBindingSize;
        if (byteSize > limit) {
            throw new Error(`${GPGPU_ERROR_PREFIX} uniform 缓冲绑定大小 ${byteSize} B 超过上限 ${limit} B`);
        }
    }

    /**
     * 校验 storage 纹理格式（核心规范白名单）。
     * @param format 纹理格式
     * @throws 不在白名单时抛出
     */
    public validateStorageTextureFormat(format: GPUTextureFormat): void {
        if (!isStorageTextureFormat(format)) {
            throw new Error(
                `${GPGPU_ERROR_PREFIX} 不支持的 storage 纹理格式 "${format}"，可用格式：${STORAGE_TEXTURE_FORMAT_LIST}`
            );
        }
    }

    /**
     * 导出可序列化快照（用于日志与设备基线采集）。
     * @returns 限额快照副本
     */
    public toJSON(): GpgpuLimitsSnapshot {
        return { ...this._values };
    }
}


