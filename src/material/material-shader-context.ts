import {
    COLOR_PIPELINE_MODE,
    DEFAULT_COLOR_MANAGEMENT,
    ResolvedColorManagementConfig,
} from '../color/color-management';

/**
 * 材质生成 shader 时可见的渲染上下文（Phase 1/2）。
 * 只包含会影响 shader define 的颜色管理状态；不进入材质 UBO。
 */
export interface MaterialShaderContext {
    colorManagement: ResolvedColorManagementConfig;
    /** 是否由材质直接编码到 Canvas（LDR_SRGB 且无 RenderTarget/后处理）。 */
    encodeOutput: boolean;
}

/** 单测 / 直接调用材质时的默认上下文：AUTO，产生默认解码/输出 define。 */
export const DEFAULT_MATERIAL_SHADER_CONTEXT: MaterialShaderContext = Object.freeze({
    colorManagement: DEFAULT_COLOR_MANAGEMENT,
    encodeOutput: false,
});

/** 当前上下文是否启用 sRGB 输入解码。 */
export function isSrgbDecodeEnabled(context?: MaterialShaderContext): boolean {
    return !!context;
}

/** 当前上下文是否需要由材质做最终 sRGB 编码。 */
export function isSrgbOutputEnabled(context?: MaterialShaderContext): boolean {
    return !!context
        && context.encodeOutput
        && context.colorManagement.mode !== COLOR_PIPELINE_MODE.HDR;
}
