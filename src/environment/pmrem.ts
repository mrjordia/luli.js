/**
 * 纯函数，便于单测；生成的 float 数据由 `HdrCubeTexture` 上传。
 *
 * 流程：
 * ```text
 * equirect ──buildCubeMip0──▶ mip0（未过滤，粗糙度 0 = 镜面）
 *                              └─prefilterSpecularCube──▶ mip1..N（GGX 重要性采样）
 * ```
 *
 * 方向约定与 `AbstractCubeTexture._cubeFaceToDirection` / `sh9.ts` 一致，
 * 保证 SH9 与 cube 采样到的是同一个环境。
 */

/**
 * 三维向量（`[x, y, z]`）。
 * @group 环境
 */
export type Vec3 = [number, number, number];

/**
 * WebGPU / GL 的 cube face 顺序（+X, -X, +Y, -Y, +Z, -Z）。
 * @group 环境
 */
export type CubeFaceIndex = 0 | 1 | 2 | 3 | 4 | 5;

/**
 * 面内 uv（`-1..1`）转方向（与 `AbstractCubeTexture` 完全一致）。
 * @param face cube face 索引
 * @param u 面内 u（`-1..1`）
 * @param v 面内 v（`-1..1`）
 * @returns 方向向量（单位化前）
 * @group 环境
 */
export function cubeFaceDirection(face: CubeFaceIndex, u: number, v: number): Vec3 {
    switch (face) {
        case 0: return [1.0, v, -u];
        case 1: return [-1.0, v, u];
        case 2: return [u, 1.0, -v];
        case 3: return [u, -1.0, v];
        case 4: return [u, v, 1.0];
        case 5: return [-u, v, -1.0];
        default: return [0, 0, 1];
    }
}

/**
 * 方向转 equirect uv（`u` 环绕 `0..1`，`v` 0 = 天顶）。
 * @param x 方向 X
 * @param y 方向 Y
 * @param z 方向 Z
 * @returns `[u, v]`
 * @group 环境
 */
export function directionToEquirectUV(x: number, y: number, z: number): [number, number] {
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;
    const phi = Math.atan2(nz, nx);
    const theta = Math.asin(Math.max(-1, Math.min(1, -ny)));
    return [(phi + Math.PI) / (2 * Math.PI), (theta + Math.PI / 2) / Math.PI];
}

/**
 * equirect uv 转方向（`directionToEquirectUV` 的逆）。
 * @param u 环绕坐标（`0..1`）
 * @param v 纵向坐标（0 = 天顶）
 * @returns 单位方向向量
 * @group 环境
 */
export function equirectUVToDirection(u: number, v: number): Vec3 {
    const phi = u * 2 * Math.PI - Math.PI;
    const theta = v * Math.PI - Math.PI / 2;
    const cosT = Math.cos(theta);
    return [Math.cos(phi) * cosT, -Math.sin(theta), Math.sin(phi) * cosT];
}

/**
 * equirect 双线性采样（`u` 环绕、`v` 夹紧）。
 * @param width 图像宽度
 * @param height 图像高度
 * @param data RGBA float 数据
 * @param u 环绕坐标（`0..1`）
 * @param v 纵向坐标（`0..1`）
 * @param out 长度 ≥ 3 的输出缓冲，写入 rgb
 * @group 环境
 */
export function sampleEquirectBilinear(
    width: number,
    height: number,
    data: Float32Array,
    u: number,
    v: number,
    out: Float32Array
): void {
    const fx = (((u % 1) + 1) % 1) * width - 0.5;
    const fy = Math.max(0, Math.min(1, v)) * height - 0.5;

    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;

    const x0w = ((x0 % width) + width) % width;
    const x1w = (((x0 + 1) % width) + width) % width;
    const y0c = Math.max(0, Math.min(height - 1, y0));
    const y1c = Math.max(0, Math.min(height - 1, y0 + 1));

    const i00 = (y0c * width + x0w) * 4;
    const i10 = (y0c * width + x1w) * 4;
    const i01 = (y1c * width + x0w) * 4;
    const i11 = (y1c * width + x1w) * 4;

    for (let c = 0; c < 3; c++) {
        const top = data[i00 + c] * (1 - tx) + data[i10 + c] * tx;
        const bottom = data[i01 + c] * (1 - tx) + data[i11 + c] * tx;
        out[c] = top * (1 - ty) + bottom * ty;
    }
}

/**
 * 粗糙度转 mip 级（与 ADR §4.3 的 `roughness * (mipCount - 1)` 一致）。
 * @param roughness 粗糙度（`[0,1]`）
 * @param mipCount mip 总数
 * @returns 浮点 mip 级
 * @group 环境
 */
export function roughnessToMip(roughness: number, mipCount: number): number {
    const r = Math.max(0, Math.min(1, roughness));
    return r * Math.max(0, mipCount - 1);
}

/**
 * 面尺寸转 mip 数（最小 mip 为 `minSize`，默认 4）。
 * @param faceSize 面边长
 * @param minSize 最小 mip 尺寸，默认 4
 * @returns mip 级数
 * @group 环境
 */
export function specularMipCount(faceSize: number, minSize = 4): number {
    let count = 1;
    let size = faceSize;
    while (size > minSize) {
        size = Math.max(1, Math.floor(size / 2));
        count++;
    }
    return count;
}

/**
 * 每级 mip 的 GGX 采样数。
 *
 * @remarks
 * mip0 **不做**过滤（粗糙度 0 必须是镜面），因此采样数为 0；
 * 之后随粗糙度上升逐步减少（粗糙时被积函数更平滑）。
 * @param mip 目标 mip 级
 * @param mipCount mip 总数
 * @returns 该级的采样数（mip0 为 0）
 * @group 环境
 */
export function pmremSampleCount(mip: number, mipCount: number): number {
    if (mip <= 0 || mipCount <= 1) return 0;
    return Math.max(16, 128 >> (mip - 1));
}

/**
 * 生成 mip0：equirect 转 cube（未过滤，粗糙度 0 保持镜面）。
 * @param srcWidth 源 equirect 宽
 * @param srcHeight 源 equirect 高
 * @param src 源 RGBA float 数据
 * @param faceSize 目标面边长
 * @returns 6 个面的 RGBA float 数组
 * @group 环境
 */
export function buildCubeMip0(
    srcWidth: number,
    srcHeight: number,
    src: Float32Array,
    faceSize: number
): Float32Array[] {
    const faces: Float32Array[] = [];
    const rgb = new Float32Array(3);

    for (let face = 0; face < 6; face++) {
        const out = new Float32Array(faceSize * faceSize * 4);
        for (let y = 0; y < faceSize; y++) {
            const v = 1.0 - ((y + 0.5) / faceSize) * 2.0;
            for (let x = 0; x < faceSize; x++) {
                const u = ((x + 0.5) / faceSize) * 2.0 - 1.0;
                const dir = cubeFaceDirection(face as CubeFaceIndex, u, v);
                const [eu, ev] = directionToEquirectUV(dir[0], dir[1], dir[2]);
                sampleEquirectBilinear(srcWidth, srcHeight, src, eu, ev, rgb);

                const idx = (y * faceSize + x) * 4;
                out[idx] = rgb[0];
                out[idx + 1] = rgb[1];
                out[idx + 2] = rgb[2];
                out[idx + 3] = 1;
            }
        }
        faces.push(out);
    }

    return faces;
}

/**
 * Hammersley 序列：`(i / n, 位翻转(i))`。
 * @param i 索引
 * @param n 总数
 * @returns `[u1, u2]`（`[0,1)` 范围）
 * @group 环境
 */
export function hammersley(i: number, n: number): [number, number] {
    let bits = i >>> 0;
    bits = ((bits << 16) | (bits >>> 16)) >>> 0;
    bits = (((bits & 0x55555555) << 1) | ((bits & 0xaaaaaaaa) >>> 1)) >>> 0;
    bits = (((bits & 0x33333333) << 2) | ((bits & 0xcccccccc) >>> 2)) >>> 0;
    bits = (((bits & 0x0f0f0f0f) << 4) | ((bits & 0xf0f0f0f0) >>> 4)) >>> 0;
    bits = (((bits & 0x00ff00ff) << 8) | ((bits & 0xff00ff00) >>> 8)) >>> 0;
    return [i / n, bits / 4294967296];
}

/** 切线空间 → 世界（`n` 为法线方向）。 */
function tangentToWorld(h: Vec3, n: Vec3): Vec3 {
    const up: Vec3 = Math.abs(n[1]) < 0.999 ? [0, 1, 0] : [1, 0, 0];
    let tx = up[1] * n[2] - up[2] * n[1];
    let ty = up[2] * n[0] - up[0] * n[2];
    let tz = up[0] * n[1] - up[1] * n[0];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl; ty /= tl; tz /= tl;

    const bx = n[1] * tz - n[2] * ty;
    const by = n[2] * tx - n[0] * tz;
    const bz = n[0] * ty - n[1] * tx;

    return [
        tx * h[0] + bx * h[1] + n[0] * h[2],
        ty * h[0] + by * h[1] + n[1] * h[2],
        tz * h[0] + bz * h[1] + n[2] * h[2],
    ];
}

/**
 * GGX 重要性采样得到的半程向量（Karis 版本，`a = roughness²`）。
 * @param u1 Hammersley u1
 * @param u2 Hammersley u2
 * @param roughness 粗糙度
 * @param n 法线方向
 * @returns 世界空间半程向量
 * @group 环境
 */
export function importanceSampleGgx(
    u1: number,
    u2: number,
    roughness: number,
    n: Vec3
): Vec3 {
    const a = roughness * roughness;
    const phi = 2 * Math.PI * u1;
    const cosTheta = Math.sqrt((1 - u2) / (1 + (a * a - 1) * u2));
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
    const hLocal: Vec3 = [Math.cos(phi) * sinTheta, Math.sin(phi) * sinTheta, cosTheta];
    return tangentToWorld(hLocal, n);
}


/**
 * 生成完整的 specular cube mip 链（`mips[mip][face]`，每层 RGBA float）。
 *
 * @param srcWidth 源 equirect 宽
 * @param srcHeight 源 equirect 高
 * @param src 源 RGBA float 数据
 * @param faceSize mip0 面边长
 * @param options.mipCount mip 级数（默认按 faceSize 推导）
 * @param options.samples 覆盖默认采样表（索引对应 mip；mip0 项被忽略）
 * @returns `mips[mip][face]` 二维数组
 * @group 环境
 */
export function prefilterSpecularCube(
    srcWidth: number,
    srcHeight: number,
    src: Float32Array,
    faceSize: number,
    options: { mipCount?: number; samples?: number[] } = {}
): Float32Array[][] {
    const mipCount = options.mipCount ?? specularMipCount(faceSize);
    const mips: Float32Array[][] = [buildCubeMip0(srcWidth, srcHeight, src, faceSize)];
    const rgb = new Float32Array(3);

    for (let mip = 1; mip < mipCount; mip++) {
        const size = Math.max(1, Math.floor(faceSize / (1 << mip)));
        const roughness = mip / (mipCount - 1);
        const samples = options.samples?.[mip] ?? pmremSampleCount(mip, mipCount);
        const faces: Float32Array[] = [];

        for (let face = 0; face < 6; face++) {
            const out = new Float32Array(size * size * 4);
            for (let y = 0; y < size; y++) {
                const v = 1.0 - ((y + 0.5) / size) * 2.0;
                for (let x = 0; x < size; x++) {
                    const u = ((x + 0.5) / size) * 2.0 - 1.0;
                    const raw = cubeFaceDirection(face as CubeFaceIndex, u, v);
                    const len = Math.hypot(raw[0], raw[1], raw[2]) || 1;
                    const n: Vec3 = [raw[0] / len, raw[1] / len, raw[2] / len];

                    let accR = 0;
                    let accG = 0;
                    let accB = 0;
                    let weightSum = 0;

                    for (let s = 0; s < samples; s++) {
                        const [u1, u2] = hammersley(s, samples);
                        const h = importanceSampleGgx(u1, u2, roughness, n);
                        // 标准 PMREM 近似：V = N = R，于是 L = 2(V·H)H − V
                        const vdoth = h[0] * n[0] + h[1] * n[1] + h[2] * n[2];
                        const lx = 2 * vdoth * h[0] - n[0];
                        const ly = 2 * vdoth * h[1] - n[1];
                        const lz = 2 * vdoth * h[2] - n[2];
                        const ndotl = lx * n[0] + ly * n[1] + lz * n[2];
                        if (ndotl <= 0) continue;

                        const [eu, ev] = directionToEquirectUV(lx, ly, lz);
                        sampleEquirectBilinear(srcWidth, srcHeight, src, eu, ev, rgb);

                        accR += rgb[0] * ndotl;
                        accG += rgb[1] * ndotl;
                        accB += rgb[2] * ndotl;
                        weightSum += ndotl;
                    }

                    const idx = (y * size + x) * 4;
                    if (weightSum > 0) {
                        out[idx] = accR / weightSum;
                        out[idx + 1] = accG / weightSum;
                        out[idx + 2] = accB / weightSum;
                    } else {
                        // 极端情况（样本全部落在背面）：退回该方向的 mip0 采样
                        const [eu, ev] = directionToEquirectUV(n[0], n[1], n[2]);
                        sampleEquirectBilinear(srcWidth, srcHeight, src, eu, ev, rgb);
                        out[idx] = rgb[0];
                        out[idx + 1] = rgb[1];
                        out[idx + 2] = rgb[2];
                    }
                    out[idx + 3] = 1;
                }
            }
            faces.push(out);
        }
        mips.push(faces);
    }

    return mips;
}

