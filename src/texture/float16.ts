/**
 * float32 → float16（IEEE 754 半精度）位编码。
 *
 * 用途：`rgba16float` 纹理由 `queue.writeTexture` 上传时需要 `Uint16Array`
 *
 * 行为约定（与硬件一致，便于单测）：
 * - 正常数：round-to-nearest-even 的简化版（加 mantissa 最低位）
 * - 下溢：进入 half 的次正规数；再小则归零（保留符号）
 * - 上溢：`±Infinity`
 * - `NaN` → quiet NaN（0x7E00 系列，保留符号位）
 */
const _f32 = new Float32Array(1);
const _u32 = new Uint32Array(_f32.buffer);

/**
 * 把单个 float32 编码为 float16（IEEE 754 半精度）的 uint16 位模式。
 * @param value 浮点值
 * @returns float16 位模式（`Uint16`）
 * @group 纹理
 */
export function float32ToFloat16(value: number): number {
    _f32[0] = value;
    const x = _u32[0];

    let bits = (x >> 16) & 0x8000;   // 符号位
    let m = (x >> 12) & 0x07ff;      // 指数(4) + 尾数高 7 位
    const e = (x >> 23) & 0xff;      // float32 指数

    if (e === 0xff) {
        // Inf / NaN
        bits |= 0x7c00;
        if ((x & 0x007fffff) !== 0) bits |= 0x0200;   // quiet NaN
        return bits;
    }
    if (e > 142) {
        // 超出 half 表示范围 → Inf
        bits |= 0x7c00;
        return bits;
    }
    if (e < 103) {
        // 小到连 half 的次正规数都不是 → ±0
        return bits;
    }
    if (e < 113) {
        // half 次正规数
        m |= 0x0800;
        bits |= (m >> (114 - e)) + ((m >> (113 - e)) & 1);
        return bits;
    }

    bits |= ((e - 112) << 10) | (m >> 1);
    bits += m & 1;                   // round to nearest
    return bits;
}

/**
 * 批量把 float32 数组编码为 float16 位模式（不修改输入）。
 * @param src 源浮点数组
 * @returns 对应的 float16 位模式数组
 * @group 纹理
 */
export function encodeFloat16Array(src: ArrayLike<number>): Uint16Array {
    const out = new Uint16Array(src.length);
    for (let i = 0; i < src.length; i++) {
        out[i] = float32ToFloat16(src[i]);
    }
    return out;
}
