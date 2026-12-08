/**
 * 语义：`rotation` 表示**环境绕 +Y 旋转的角度**（右手系，+Y 向上）。
 * 渲染时需要把「世界方向」转到「环境空间」再采样，即应用 `R_y(-rotation)`：
 *
 * ```text
 * x' = cos(θ)·x − sin(θ)·z
 * z' = sin(θ)·x + cos(θ)·z
 * y' = y
 * ```
 *
 * 这样同一份环境数据可以被多个场景以不同朝向使用（不必重新预过滤）。
 * `shader/common/binding/environment.wgsl` 里的 `rotateEnvDir()` 与本函数**逐字对应**。
 * @param x 方向 X
 * @param y 方向 Y
 * @param z 方向 Z
 * @param rotation 环境绕 +Y 的旋转角度（弧度）
 * @param out 可选输出三元组；提供时原地写入并返回
 * @returns 旋转后的方向 `[x, y, z]`
 * @group 环境
 */
export function rotateEnvironmentDirection(
    x: number,
    y: number,
    z: number,
    rotation: number,
    out?: [number, number, number]
): [number, number, number] {
    const c = Math.cos(rotation);
    const s = Math.sin(rotation);
    const rx = c * x - s * z;
    const rz = s * x + c * z;
    if (out) {
        out[0] = rx;
        out[1] = y;
        out[2] = rz;
        return out;
    }
    return [rx, y, rz];
}
