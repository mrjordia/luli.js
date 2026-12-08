/**
 * 纯 CPU：把 equirect 环境图投影成 9 个系数，供材质做**漫反射**环境光。
 *
 * 约定：
 * - 系数按 `[L00, L1-1, L10, L11, L2-2, L2-1, L20, L21, L22]` 排列，存成 27 个 float（rgb 交错）；
 * - 方向约定与 `pmrem.ts` / `AbstractCubeTexture._directionToEquirectUV` 完全一致：
 *   `phi = u*2π - π`、`theta = v*π - π/2`、`y = -sin(theta)`；
 * - 余弦卷积系数 `A0 = π`、`A1 = 2π/3`、`A2 = π/4`（Lambert 漫反射）。
 */

/** 系数个数（9）与 float 数量（9 × rgb = 27）。 */
export const SH_COEFF_COUNT = 9;
/** 球谐系数的 float 总数（9 个系数 × RGB）。 */
export const SH_FLOAT_COUNT = SH_COEFF_COUNT * 3;

/** Lambert 余弦卷积系数（按 band 0/1/2）。 */
const BAND_CONVOLUTION = [Math.PI, (2 * Math.PI) / 3, Math.PI / 4];

/** 每个系数所属的 band（0/1/2）。 */
const COEFF_BAND = [0, 1, 1, 1, 2, 2, 2, 2, 2];

/** 球谐（SH9）计算结果（系数 + 强度等）。 */
export interface Sh9Result {
    /** 27 个 float：`sh[i * 3 + channel]` */
    sh: Float32Array;
    /** 环境的平均辐亮度（用于 fog / 背景兜底） */
    averageColor: [number, number, number];
    /** 参与投影的样本数（诊断用） */
    sampleCount: number;
}

/** 写入 9 个基函数值（`out` 长度至少 9）。 */
export function shBasis9(x: number, y: number, z: number, out: Float32Array): void {
    out[0] = 0.282095;
    out[1] = 0.488603 * y;
    out[2] = 0.488603 * z;
    out[3] = 0.488603 * x;
    out[4] = 1.092548 * x * y;
    out[5] = 1.092548 * y * z;
    out[6] = 0.315392 * (3 * z * z - 1);
    out[7] = 1.092548 * x * z;
    out[8] = 0.546274 * (x * x - y * y);
}

/**
 * 由 equirect 的线性 RGBA float 数据投影出 SH9。
 *
 * @param stride 采样步长（1 = 全像素）。大图建议 2~8：SH 只需要低频信息，
 *   步长会同时降低耗时与内存带宽。
 */
export function projectEquirectToSh9(
    width: number,
    height: number,
    data: Float32Array,
    stride = 1
): Sh9Result {
    if (width <= 0 || height <= 0) {
        throw new Error(`[SH9] 尺寸非法：${width}x${height}`);
    }
    const step = Math.max(1, Math.floor(stride));
    const sh = new Float32Array(SH_FLOAT_COUNT);
    const basis = new Float32Array(SH_COEFF_COUNT);

    let avgR = 0;
    let avgG = 0;
    let avgB = 0;
    let totalSolidAngle = 0;
    let sampleCount = 0;

    const dPhiStep = ((2 * Math.PI) / width) * step;
    const dThetaStep = (Math.PI / height) * step;

    for (let y = 0; y < height; y += step) {
        const v = (y + 0.5) / height;
        const theta = v * Math.PI - Math.PI / 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const yDir = -sinT;
        // dΩ = dφ · dθ · cos(θ)（θ 从赤道量起，等价于极角的 sinθ）
        const ringSolid = dPhiStep * dThetaStep * cosT;

        for (let x = 0; x < width; x += step) {
            const u = (x + 0.5) / width;
            const phi = u * 2 * Math.PI - Math.PI;
            const dirX = Math.cos(phi) * cosT;
            const dirZ = Math.sin(phi) * cosT;

            shBasis9(dirX, yDir, dirZ, basis);

            const idx = (y * width + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            for (let c = 0; c < SH_COEFF_COUNT; c++) {
                const w = basis[c] * ringSolid;
                sh[c * 3] += r * w;
                sh[c * 3 + 1] += g * w;
                sh[c * 3 + 2] += b * w;
            }

            avgR += r * ringSolid;
            avgG += g * ringSolid;
            avgB += b * ringSolid;
            totalSolidAngle += ringSolid;
            sampleCount++;
        }
    }

    const invTotal = totalSolidAngle > 0 ? 1 / totalSolidAngle : 0;
    return {
        sh,
        averageColor: [avgR * invTotal, avgG * invTotal, avgB * invTotal],
        sampleCount,
    };
}

/**
 * 用 SH9 求某方向的**辐照度**（已含余弦卷积，可直接乘 albedo）。
 *
 * 常量环境 `L = c` 时结果 ≈ `π * c`（Lambert 半球积分的正确值）。
 */
export function evaluateIrradianceSh9(
    sh: Float32Array,
    x: number,
    y: number,
    z: number,
    out?: [number, number, number]
): [number, number, number] {
    const basis = new Float32Array(SH_COEFF_COUNT);
    shBasis9(x, y, z, basis);

    let r = 0;
    let g = 0;
    let b = 0;
    for (let c = 0; c < SH_COEFF_COUNT; c++) {
        const scale = basis[c] * BAND_CONVOLUTION[COEFF_BAND[c]];
        r += sh[c * 3] * scale;
        g += sh[c * 3 + 1] * scale;
        b += sh[c * 3 + 2] * scale;
    }

    const result: [number, number, number] = [Math.max(0, r), Math.max(0, g), Math.max(0, b)];
    if (out) {
        out[0] = result[0];
        out[1] = result[1];
        out[2] = result[2];
        return out;
    }
    return result;
}

/** 给 shader 用的 9 × vec4 打包（rgb + 1 个填充，便于直接 memcpy 到 UBO）。 */
export function packSh9ToVec4(sh: Float32Array): Float32Array {
    const out = new Float32Array(SH_COEFF_COUNT * 4);
    for (let c = 0; c < SH_COEFF_COUNT; c++) {
        out[c * 4] = sh[c * 3];
        out[c * 4 + 1] = sh[c * 3 + 1];
        out[c * 4 + 2] = sh[c * 3 + 2];
        out[c * 4 + 3] = 0;
    }
    return out;
}
