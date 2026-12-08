import { STENCIL_COMPARE, STENCIL_OP, STENCIL_PASS_MODE } from '../../constant';

/**
 * 模板状态解析（S0 基础设施）。
 *
 * 分工：
 *  - `compare / failOp / depthFailOp / passOp / readMask / writeMask` 属于**管线状态**（本文件）；
 *  - `reference` 属于**动态状态**（`RenderPassEncoder.setStencilReference`），
 *    因此更换参考值不会产生管线变体。
 *
 * 默认参考值统一为 {@link DEFAULT_STENCIL_REFERENCE}，材质可用 `stencilReference` 覆盖。
 */
export const DEFAULT_STENCIL_REFERENCE = 1;

/**
 * 单个面（正面 / 背面）的模板状态。
 * @group 渲染管
 */
export interface StencilFaceState {
    compare: STENCIL_COMPARE;
    failOp: STENCIL_OP;
    depthFailOp: STENCIL_OP;
    passOp: STENCIL_OP;
}

/**
 * 已解析的完整模板状态（用于管线特征与编码阶段）。
 * @group 渲染管
 */
export interface ResolvedStencilState {
    front: StencilFaceState;
    back: StencilFaceState;
    readMask: number;
    writeMask: number;
    /** 动态参考值（写入 RenderPass，而不是管线） */
    reference: number;
}

/** 关闭模板时的 face 状态：比较恒通过、所有操作 keep */
const IDLE_FACE: StencilFaceState = {
    compare: STENCIL_COMPARE.ALWAYS,
    failOp: STENCIL_OP.KEEP,
    depthFailOp: STENCIL_OP.KEEP,
    passOp: STENCIL_OP.KEEP
};

/**
 * 把语义化模式解析为完整的模板状态。
 * 正面/背面默认一致（双面材质封口时由后续 capping 组件按需拆分）。
 */
export function resolveStencilState(mode: STENCIL_PASS_MODE): ResolvedStencilState {
    switch (mode) {
        case STENCIL_PASS_MODE.MASK_WRITE:
            return {
                front: { ...IDLE_FACE, passOp: STENCIL_OP.REPLACE },
                back: { ...IDLE_FACE, passOp: STENCIL_OP.REPLACE },
                readMask: 0xFF,
                writeMask: 0xFF,
                reference: DEFAULT_STENCIL_REFERENCE
            };
        case STENCIL_PASS_MODE.TEST_EQUAL:
            return {
                front: { ...IDLE_FACE, compare: STENCIL_COMPARE.EQUAL },
                back: { ...IDLE_FACE, compare: STENCIL_COMPARE.EQUAL },
                readMask: 0xFF,
                writeMask: 0x00,
                reference: DEFAULT_STENCIL_REFERENCE
            };
        case STENCIL_PASS_MODE.TEST_NOT_EQUAL:
            return {
                front: { ...IDLE_FACE, compare: STENCIL_COMPARE.NOT_EQUAL },
                back: { ...IDLE_FACE, compare: STENCIL_COMPARE.NOT_EQUAL },
                readMask: 0xFF,
                writeMask: 0x00,
                reference: DEFAULT_STENCIL_REFERENCE
            };
        default:
            return {
                front: IDLE_FACE,
                back: IDLE_FACE,
                readMask: 0xFF,
                writeMask: 0x00,
                reference: 0
            };
    }
}

/** 是否启用了模板（用于跳过 `setStencilReference` 等动态调用） */
export function isStencilEnabled(mode: STENCIL_PASS_MODE): boolean {
    return mode !== STENCIL_PASS_MODE.NONE;
}

/**
 * 转到 WebGPU face 状态。
 * 本库枚举值刻意与 `GPUCompareFunction` / `GPUStencilOperation` 的字符串一致，
 * 这里集中做一次类型收窄，避免调用点散落 `as`。
 */
export function toGPUStencilFace(state: StencilFaceState): GPUStencilFaceState {
    return {
        compare: state.compare as unknown as GPUCompareFunction,
        failOp: state.failOp as unknown as GPUStencilOperation,
        depthFailOp: state.depthFailOp as unknown as GPUStencilOperation,
        passOp: state.passOp as unknown as GPUStencilOperation
    };
}
