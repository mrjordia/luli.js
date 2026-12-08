/**
 * 颜色空间定义（配合 sRGB ↔ 线性转换工具）。
 *
 * @remarks
 * 约定：
 * - 工作空间固定为 `LINEAR_SRGB`（scene-referred）；
 * - 输出空间默认 `SRGB`（display-referred）；
 * - 未显式声明 colorSpace 的输入颜色默认按 `SRGB` 解释。
 * @group 颜色
 */
export enum COLOR_SPACE {
    /** 标准 sRGB（display-referred，带伽马）。 */
    SRGB = 'srgb',
    /** 线性 sRGB（scene-referred，光照计算使用）。 */
    LINEAR_SRGB = 'linear-srgb',
}

/**
 * 判断值是否为当前支持的颜色空间。
 * @param value 待判定值
 * @returns 是受支持的颜色空间返回 `true`
 * @group 颜色
 */
export function isColorSpace(value: unknown): value is COLOR_SPACE {
    return value === COLOR_SPACE.SRGB || value === COLOR_SPACE.LINEAR_SRGB;
}

/**
 * 解析非空 colorSpace；省略（`null` / `undefined`）时按线性处理（数据纹理 / 未知来源）。
 * @param value 颜色空间（可选）
 * @returns 解析后的颜色空间（默认 `LINEAR_SRGB`）
 * @group 颜色
 */
export function resolveColorSpace(value?: COLOR_SPACE | null): COLOR_SPACE {
    return value ?? COLOR_SPACE.LINEAR_SRGB;
}

/**
 * sRGB 分量（`0..1`）转线性 sRGB。
 * @param value sRGB 分量（钳制到 `[0,1]`；非有限值按 0 处理）
 * @returns 线性分量（`[0,1]`）
 * @group 颜色
 */
export function srgbToLinear(value: number): number {
    if (!Number.isFinite(value)) return 0;
    const c = Math.max(0, Math.min(1, value));
    if (c <= 0) return 0;
    if (c >= 1) return 1;
    return c <= 0.04045
        ? c / 12.92
        : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * 线性 sRGB 分量转 sRGB（`0..1`）。
 * @param value 线性分量（钳制到 `[0,1]`；非有限值按 0 处理）
 * @returns sRGB 分量（`[0,1]`）
 * @group 颜色
 */
export function linearToSrgb(value: number): number {
    if (!Number.isFinite(value)) return 0;
    const c = Math.max(0, Math.min(1, value));
    if (c <= 0) return 0;
    if (c >= 1) return 1;
    return c <= 0.0031308
        ? c * 12.92
        : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/**
 * vec3 sRGB 转线性。
 * @param r 红色分量
 * @param g 绿色分量
 * @param b 蓝色分量
 * @returns 线性 RGB 三元组
 * @group 颜色
 */
export function srgbToLinear3(
    r: number,
    g: number,
    b: number
): [number, number, number] {
    return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
}

/**
 * vec3 线性转 sRGB。
 * @param r 红色分量
 * @param g 绿色分量
 * @param b 蓝色分量
 * @returns sRGB RGB 三元组
 * @group 颜色
 */
export function linearToSrgb3(
    r: number,
    g: number,
    b: number
): [number, number, number] {
    return [linearToSrgb(r), linearToSrgb(g), linearToSrgb(b)];
}

