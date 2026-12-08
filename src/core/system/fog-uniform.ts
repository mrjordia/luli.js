import { FOG_TYPE } from '../../constant';
import type { FogConfig } from '../scene';
import type { Nullable } from '../../util/nullable';
import { COLOR_SPACE, srgbToLinear } from '../../color/color-space';

/** 雾 UBO 的浮点数量：colorAndEnabled(vec4) + params(vec4) */
export const FOG_UNIFORM_FLOATS = 8;
/** 雾 UBO 分配字节数（32B 有效 + 预留，便于后续扩展高度雾等） */
export const FOG_UNIFORM_BYTES = 64;

/** 默认线性雾近端距离。 */
export const DEFAULT_FOG_NEAR = 10;
/** 默认线性雾远端距离。 */
export const DEFAULT_FOG_FAR = 100;
/** 默认指数雾密度。 */
export const DEFAULT_FOG_DENSITY = 0.02;

/**
 * 解析实际生效的雾配置。
 *  - 视口未覆盖（undefined）→ 使用场景配置
 *  - 视口显式传 null → 该视口禁用雾
 *  - 视口传 FogConfig → 使用视口配置
 */
export function resolveFog(
    sceneFog: Nullable<FogConfig>,
    viewportFog: Nullable<FogConfig> | undefined
): Nullable<FogConfig> {
    return viewportFog === undefined ? sceneFog : viewportFog;
}

function finiteOr(value: Nullable<number>, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/**
 * 把雾配置规范化并打包为 fog UBO 数据（8 个 float）。
 *
 * 布局：
 *   [0..2] 雾色 rgb（0-1，按 0xRRGGBB 解析）
 *   [3]    启用标志（0/1）
 *   [4]    near（视图空间 Z，单位与世界一致）
 *   [5]    far（保证 far >= near + 1e-3）
 *   [6]    density（>= 0）
 *   [7]    类型：0 线性 / 1 FogExp2 / 2 经典指数
 *
 * @param out 可选复用数组（避免每帧分配），长度需为 {@link FOG_UNIFORM_FLOATS}
 * @param linearize 是否把 sRGB 雾色转换为线性（新颜色管线为 true；保留 false 供纯函数测试）
 */
export function packFog(
    fog: Nullable<FogConfig>,
    out?: Float32Array,
    linearize = false
): Float32Array {
    const data = out ?? new Float32Array(FOG_UNIFORM_FLOATS);
    data.fill(0);
    if (!fog) return data;

    // 无配置时保持全零：雾色为黑（默认黑色），启用标志为 0
    const color = fog.color >>> 0;
    const r = ((color >> 16) & 0xff) / 255;
    const g = ((color >> 8) & 0xff) / 255;
    const b = (color & 0xff) / 255;
    const convert = linearize && (fog.colorSpace ?? COLOR_SPACE.SRGB) === COLOR_SPACE.SRGB;
    data[0] = convert ? srgbToLinear(r) : r;
    data[1] = convert ? srgbToLinear(g) : g;
    data[2] = convert ? srgbToLinear(b) : b;
    data[3] = 1;

    const near = Math.max(0, finiteOr(fog.near, DEFAULT_FOG_NEAR));
    const far = Math.max(finiteOr(fog.far, DEFAULT_FOG_FAR), near + 1e-3);
    const density = Math.max(0, finiteOr(fog.density, DEFAULT_FOG_DENSITY));

    data[4] = near;
    data[5] = far;
    data[6] = density;
    data[7] = fog.type === FOG_TYPE.LINEAR
        ? 0
        : fog.type === FOG_TYPE.EXPONENTIAL_CLASSIC
            ? 2
            : 1;

    return data;
}
