import { ATTACHMENT_LOAD_OP, ATTACHMENT_STORE_OP } from '../../constant';
import { COLOR_SPACE } from '../../color/color-space';

/**
 * Render Graph 类型（ADR-0002 / Phase 1）。
 *
 * 本文件只有**类型与枚举**，不含任何 GPU 依赖，供编译器、执行器与测试共用。
 */

/** 资源生命周期（ADR-0002 §5.1）。 */
export enum RG_RESOURCE_LIFETIME {
    /** 帧内有效，可被别名复用。 */
    TRANSIENT = 'transient',
    /** 跨帧保留（TAA 历史、曝光适应）。 */
    PERSISTENT = 'persistent',
    /** 外部注入（Canvas / CanvasGroup 目标 / 用户 RT），清屏不由本图接管。 */
    EXTERNAL = 'external',
}

/** 纹理资源声明（编译期）。 */
export interface RGTextureDesc {
    /** 资源键（同一张图内唯一），见 ADR-0002 §5.2 命名规范。 */
    name: string;
    /** `GPUTextureFormat`；用 string 以便纯函数单测。 */
    format: string;
    /** 颜色空间；默认 `LINEAR_SRGB`（后处理链内一律线性）。 */
    colorSpace?: COLOR_SPACE;
    /** 相对视口分辨率的缩放（1 / 0.5 / 0.25 …）；默认 1。 */
    scale?: number;
    /** 固定尺寸（优先于 `scale`，用于 LUT / 1×1 资源）。 */
    fixedSize?: { width: number; height: number };
    /** 生命周期；默认 `TRANSIENT`。 */
    lifetime?: RG_RESOURCE_LIFETIME;
    /** 采样数（MSAA）；默认 1。 */
    sampleCount?: number;
    /** 调试标签。 */
    label?: string;
}

/** Pass 声明（编译期）。 */
export interface RGPassDesc {
    /** Pass 唯一名（`after` 也用它引用）。 */
    name: string;
    /** 读取的资源键。 */
    reads?: string[];
    /** 写入的资源键。 */
    writes?: string[];
    /** 显式顺序依赖（无资源依赖时使用）。 */
    after?: string[];
    /**
     * 裁剪钩子：`false` 表示整体跳过（effect 关闭等）。
     * 省略视为启用。
     */
    enabled?: boolean;
}

/** 编译输入。 */
export interface RGCompileInput {
    /** 视口像素宽（用于按 `scale` 推导资源尺寸）。 */
    width: number;
    /** 视口像素高。 */
    height: number;
    /** 资源声明。 */
    resources: readonly RGTextureDesc[];
    /** Pass 声明（声明顺序即同优先级时的稳定排序依据）。 */
    passes: readonly RGPassDesc[];
    /**
     * 必须保留的资源根（可达性分析的起点）。
     *
     * 省略时自动取「被写但从没被读」的终端资源；`EXTERNAL` 资源始终保留。
     */
    outputs?: readonly string[];
}

/** 单个资源在编译后的信息。 */
export interface RGResourceInfo {
    name: string;
    desc: RGTextureDesc;
    lifetime: RG_RESOURCE_LIFETIME;
    /** 推导出的像素尺寸。 */
    width: number;
    height: number;
    sampleCount: number;
    /** 显存估算（字节）。 */
    bytes: number;
    /** 是否被裁剪。 */
    culled: boolean;
    /** 首个写入该资源的 Pass 序号（无写入为 null）。 */
    firstWriteIndex: number | null;
    /** 最后一次使用（读或写）的 Pass 序号。 */
    lastUseIndex: number | null;
    /** 写入者（按执行顺序）。 */
    writers: string[];
    /** 读取者（按执行顺序）。 */
    readers: string[];
}

/** 单个 Pass 对单个资源的 `loadOp` / `storeOp`。 */
export interface RGAttachmentOps {
    loadOp: ATTACHMENT_LOAD_OP;
    storeOp: ATTACHMENT_STORE_OP;
    /** 是否由 FrameGraph 推导（external / persistent 为 false）。 */
    derived: boolean;
}

/** 编译后的 Pass。 */
export interface RGPassPlan {
    name: string;
    /** 执行顺序（0 起）。 */
    index: number;
    reads: string[];
    writes: string[];
    /** 每个写入附件的 ops。 */
    ops: Record<string, RGAttachmentOps>;
}

/** 编译诊断。 */
export interface RGCompileDiagnostics {
    /** 声明的 Pass 总数（含被裁剪）。 */
    totalPasses: number;
    /** 实际执行的 Pass 数。 */
    executedPasses: number;
    /** 被裁剪的 Pass（禁用 + 不可达，按声明顺序）。 */
    culledPasses: string[];
    /** 仅因 `enabled === false` 被裁剪的 Pass。 */
    disabledPasses: string[];
    /** 仅因不可达（没有任何存活消费者）被裁剪的 Pass。 */
    unreachablePasses: string[];
    /** 被裁剪的资源。 */
    culledResources: string[];
    /** 全部瞬态资源字节合计（不做别名）。 */
    transientBytes: number;
    /** 按生命周期区间计算的瞬态峰值字节（别名前的下界）。 */
    peakTransientBytes: number;
    /** 同资源多写入者的冲突记录。 */
    writeConflicts: { resource: string; passes: string[] }[];
}

/** 编译结果。 */
export interface RGCompileResult {
    passes: RGPassPlan[];
    resources: RGResourceInfo[];
    diagnostics: RGCompileDiagnostics;
}

/**
 * 后处理 Pass 需要的相机参数（ADR-0002 §24 / S0）。
 *
 * 只保留**视空间重建**必需的四个量，避免 effect 依赖完整相机矩阵：
 * - `near` / `far`：深度线性化；
 * - `tanHalfFov`：由 NDC 还原视空间 x/y；
 * - `aspect`：宽高比（与 AO 分辨率无关）。
 *
 * 由 `PostChainPass` 每帧从 `viewport.camera` 解析并经 `RGPassIO.camera` 下发；
 * 解析不到（正交相机 / 无相机）时为 `undefined`，消费方应自行降级。
 */
export interface RGPostCamera {
    near: number;
    far: number;
    tanHalfFov: number;
    aspect: number;
}

/** 编译错误码。 */
export enum RG_COMPILE_ERROR {
    DUPLICATE_RESOURCE = 'duplicate-resource',
    DUPLICATE_PASS = 'duplicate-pass',
    UNKNOWN_RESOURCE = 'unknown-resource',
    UNKNOWN_PASS_AFTER = 'unknown-pass-after',
    CYCLE = 'cycle',
}

/** 编译错误（带结构化细节，便于测试与诊断）。 */
export class RGCompileError extends Error {
    public readonly code: RG_COMPILE_ERROR;
    public readonly details: Record<string, unknown>;

    constructor(code: RG_COMPILE_ERROR, message: string, details: Record<string, unknown> = {}) {
        super(`[FrameGraph] ${message}`);
        this.name = 'RGCompileError';
        this.code = code;
        this.details = details;
    }
}
