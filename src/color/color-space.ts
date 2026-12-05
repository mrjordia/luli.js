/**
 * 颜色空间定义与 sRGB ↔ 线性转换（Phase 1）。
 *
 * 约定：
 * - 工作空间固定为 `LINEAR_SRGB`（scene-referred）；
 * - 输出空间默认 `SRGB`（display-referred）；
 * - 未显式声明 colorSpace 的输入颜色默认按 `SRGB` 解释。
 */
export enum COLOR_SPACE {
    SRGB = 'srgb',
    LINEAR_SRGB = 'linear-srgb',
}

/** 是否为当前支持的颜色空间。 */
export function isColorSpace(value: unknown): value is COLOR_SPACE {
    return value === COLOR_SPACE.SRGB || value === COLOR_SPACE.LINEAR_SRGB;
}

/** 解析非空 colorSpace；省略时按线性处理（数据纹理/未知来源）。 */
export function resolveColorSpace(value?: COLOR_SPACE | null): COLOR_SPACE {
    return value ?? COLOR_SPACE.LINEAR_SRGB;
}

/** sRGB 分量（0..1）→ 线性 sRGB。 */
export function srgbToLinear(value: number): number {
    if (!Number.isFinite(value)) return 0;
    const c = Math.max(0, Math.min(1, value));
    if (c <= 0) return 0;
    if (c >= 1) return 1;
    return c <= 0.04045
        ? c / 12.92
        : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** 线性 sRGB 分量 → sRGB（0..1）。 */
export function linearToSrgb(value: number): number {
    if (!Number.isFinite(value)) return 0;
    const c = Math.max(0, Math.min(1, value));
    if (c <= 0) return 0;
    if (c >= 1) return 1;
    return c <= 0.0031308
        ? c * 12.92
        : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** vec3 sRGB → 线性。 */
export function srgbToLinear3(
    r: number,
    g: number,
    b: number
): [number, number, number] {
    return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
}

/** vec3 线性 → sRGB。 */
export function linearToSrgb3(
    r: number,
    g: number,
    b: number
): [number, number, number] {
    return [linearToSrgb(r), linearToSrgb(g), linearToSrgb(b)];
}

