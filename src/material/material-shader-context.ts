import {
    COLOR_PIPELINE_MODE,
    DEFAULT_COLOR_MANAGEMENT,
    ResolvedColorManagementConfig,
} from '../color/color-management';

/**
 * 只包含会影响 shader define 的颜色管理状态；不进入材质 UBO。
 * @group 材质
 */
export interface MaterialShaderContext {
    /** 已解析的颜色管理配置。 */
    colorManagement: ResolvedColorManagementConfig;
    /** 是否由材质直接编码到 Canvas（LDR_SRGB 且无 RenderTarget/后处理）。 */
    encodeOutput: boolean;
}

/**
 * 单测 / 直接调用材质时的默认上下文：AUTO，产生默认解码 / 输出 define。
 * @group 材质
 */
export const DEFAULT_MATERIAL_SHADER_CONTEXT: MaterialShaderContext = Object.freeze({
    colorManagement: DEFAULT_COLOR_MANAGEMENT,
    encodeOutput: false,
});

/**
 * 判断当前上下文是否启用 sRGB 输入解码。
 * @param context 材质着色器上下文（可选）
 * @returns 提供上下文即视为启用
 * @group 材质
 */
export function isSrgbDecodeEnabled(context?: MaterialShaderContext): boolean {
    return !!context;
}

/**
 * 判断当前上下文是否需要由材质做最终 sRGB 编码（LDR 且直接输出到 Canvas）。
 * @param context 材质着色器上下文（可选）
 * @returns 需要材质编码返回 `true`
 * @group 材质
 */
export function isSrgbOutputEnabled(context?: MaterialShaderContext): boolean {
    return !!context
        && context.encodeOutput
        && context.colorManagement.mode !== COLOR_PIPELINE_MODE.HDR;
}
