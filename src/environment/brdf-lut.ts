/**
 *
 * 纯 CPU 积分：`G_Vis` 与菲涅尔项的经验表，供材质做镜面 IBL：
 *
 * ```wgsl
 * dfg = lut(NdotV, roughness);            // .x = scale, .y = bias
 * spec = prefiltered * (F0 * dfg.x + dfg.y);
 * ```
 *
 * 数据布局：`RGBA` float（`.r = A 项（scale）`, `.g = B 项（bias）`, `.b = 0`, `.a = 1`），
 * 采样坐标 `x = NdotV`、`y = roughness`。
 *
 * > 为什么是 `rgba16float` 而不是 `rg16float`：WebGPU 的 `STORAGE_BINDING` 允许
 * > `rgba16float`，不允许 `rg16float`；本实现走 CPU 生成 + `writeTexture`
 */

import { hammersley, importanceSampleGgx, type Vec3 } from './pmrem';

/** Smith-Schlick 的 `k`（IBL 用 `a/2`，直接光用 `(a+1)²/8`）。 */
function geometrySchlickG1(ndotv: number, k: number): number {
    return ndotv / (ndotv * (1 - k) + k);
}

/**
 * 单个 `(NdotV, roughness)` 的 DFG 积分（蒙特卡洛，Smith-Schlick 几何项）。
 * @param ndotv 法线·视线（`[0,1]`）
 * @param roughness 粗糙度（`[0,1]`）
 * @param samples 采样数，默认 128
 * @returns `[scale, bias]`（即 A 项与 B 项）
 * @group 环境
 */
export function integrateBrdf(ndotv: number, roughness: number, samples = 128): [number, number] {
    const n = Math.max(1, Math.floor(samples));
    const clampedNdotV = Math.max(1e-4, Math.min(1, ndotv));
    const v: Vec3 = [Math.sqrt(Math.max(0, 1 - clampedNdotV * clampedNdotV)), 0, clampedNdotV];
    const axis: Vec3 = [0, 0, 1];
    const a = roughness * roughness;
    const k = a / 2;

    let scale = 0;
    let bias = 0;

    for (let i = 0; i < n; i++) {
        const [u1, u2] = hammersley(i, n);
        const h = importanceSampleGgx(u1, u2, roughness, axis);

        const vdoth = v[0] * h[0] + v[1] * h[1] + v[2] * h[2];
        const lx = 2 * vdoth * h[0] - v[0];
        const ly = 2 * vdoth * h[1] - v[1];
        const lz = 2 * vdoth * h[2] - v[2];

        const ndotl = Math.max(0, lz);
        const ndoth = Math.max(0, h[2]);
        const clampedVdotH = Math.max(0, vdoth);

        if (ndotl > 0 && ndoth > 0) {
            const g = geometrySchlickG1(clampedNdotV, k) * geometrySchlickG1(ndotl, k);
            const gVis = (g * clampedVdotH) / (ndoth * clampedNdotV);
            const fc = Math.pow(1 - clampedVdotH, 5);
            scale += (1 - fc) * gVis;
            bias += fc * gVis;
        }
    }

    return [scale / n, bias / n];
}

/**
 * 生成整张 LUT（`size × size`，RGBA float）。
 *
 * @param size 边长（默认 64；`x` 轴为 NdotV，`y` 轴为 roughness）
 * @param samples 每个像素的积分样本数（默认 128）
 * @returns 长度为 `size × size × 4` 的 RGBA float 数组
 * @group 环境
 */
export function computeBrdfLut(size = 64, samples = 128): Float32Array {
    const dim = Math.max(2, Math.floor(size));
    const out = new Float32Array(dim * dim * 4);

    for (let y = 0; y < dim; y++) {
        const roughness = Math.min(1, Math.max(0, (y + 0.5) / dim));
        for (let x = 0; x < dim; x++) {
            const ndotv = Math.min(1, Math.max(1e-4, (x + 0.5) / dim));
            const [scale, bias] = integrateBrdf(ndotv, roughness, samples);
            const idx = (y * dim + x) * 4;
            out[idx] = scale;
            out[idx + 1] = bias;
            out[idx + 2] = 0;
            out[idx + 3] = 1;
        }
    }

    return out;
}

/**
 * LUT 采样坐标约定（供 shader 与单测共用）。
 * @group 环境
 */
export const BRDF_LUT_SAMPLING = Object.freeze({
    xAxis: 'NdotV',
    yAxis: 'roughness',
    channels: { scale: 'r', bias: 'g' },
});
