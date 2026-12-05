/**
 * 纹理显存估算（纯函数，无 WebGPU 依赖）。
 *
 * 供 `CanvasGroup`（共享目标显存）与 Render Graph（瞬态资源峰值/带宽）共用，
 * 避免两份格式表各自漂移。
 */

/**
 * 常见纹理格式的每像素字节数。
 *
 * 只覆盖渲染目标 / 后处理常用的颜色与深度格式；未知格式按 4 字节估算。
 */
const FORMAT_BYTES_PER_PIXEL: Record<string, number> = {
    'rgba16float': 8,
    'rgba32float': 16,
    'rgba8unorm': 4,
    'rgba8unorm-srgb': 4,
    'bgra8unorm': 4,
    'bgra8unorm-srgb': 4,
    'rg8unorm': 2,
    'r8unorm': 1,
    'depth32float': 4,
    'depth24plus': 4,
    'depth24plus-stencil8': 4,
    'stencil8': 1,
};

/** 未知格式的兜底字节数。 */
export const DEFAULT_BYTES_PER_PIXEL = 4;

/** 该格式是否已知（未命中时使用 `DEFAULT_BYTES_PER_PIXEL`）。 */
export function isKnownTextureFormat(format: string): boolean {
    return FORMAT_BYTES_PER_PIXEL[format] !== undefined;
}

/** 每像素字节数；未知格式返回兜底值。 */
export function getFormatBytesPerPixel(format: string): number {
    return FORMAT_BYTES_PER_PIXEL[format] ?? DEFAULT_BYTES_PER_PIXEL;
}

/**
 * 估算单张纹理的显存占用（字节）。
 *
 * @param sampleCount MSAA 采样数（>=1）；尺寸与字节数均按采样数放大。
 */
export function estimateTextureBytes(
    format: string,
    width: number,
    height: number,
    sampleCount = 1
): number {
    const bytesPerPixel = getFormatBytesPerPixel(format);
    const samples = Math.max(1, Math.floor(sampleCount));
    return Math.max(0, Math.floor(width)) * Math.max(0, Math.floor(height)) * bytesPerPixel * samples;
}
