import { Ray } from './ray';
import { Vector3 } from './vector3';

/*
 * 射线 × 形状 的相交测试（纯函数、无状态、不分配临时对象）。
 *
 * 统一约定：**未命中返回 `-1`，命中返回射线参数 `t`**（同时满足 `ray.tMin ≤ t ≤ ray.tMax`）。
 * 所有函数都支持**非单位方向**——世界射线变换到模型空间时不做归一化，
 * `t` 与世界空间保持同一数值（见 {@link Ray}）。
 *
 * `*At` 系列接收标量分量，供三角形 / 线段循环内联调用以避免临时对象分配；
 * 每个 `*At` 之后紧跟对应的 `Vector3` 便利版。
 */

/**
 * 射线 × 球（几何解法）。
 *
 * @remarks
 * 设 `oc = origin - center`、`a = |direction|²`、`b = oc · direction`、
 * `c = oc · oc - radius²`，解 `a·t² + 2b·t + c = 0`：
 * 先取近交点 `(-b - √(b² - a·c)) / a`，越界（超出 `tMin / tMax`）再取远交点。
 * 除以 `a` 使该函数对**非单位方向**（如模型空间变换后的射线）同样成立；
 * `a = 1` 时退化为教科书形式 `b² - c`。
 * @param ray 射线
 * @param centerX 球心 X
 * @param centerY 球心 Y
 * @param centerZ 球心 Z
 * @param radius 半径
 * @returns 命中距离 `t`；未命中（零方向 / 背向 / 超出 `tMin..tMax`）返回 -1
 * @group 数学
 */
export function raySphereAt(
    ray: Ray,
    centerX: number,
    centerY: number,
    centerZ: number,
    radius: number
): number {
    const ox = ray.origin.x - centerX;
    const oy = ray.origin.y - centerY;
    const oz = ray.origin.z - centerZ;

    const dx = ray.direction.x;
    const dy = ray.direction.y;
    const dz = ray.direction.z;
    const a = dx * dx + dy * dy + dz * dz;
    if (!(a > 0)) return -1;

    const b = ox * dx + oy * dy + oz * dz;
    const c = ox * ox + oy * oy + oz * oz - radius * radius;

    const discriminant = b * b - a * c;
    if (discriminant < 0) return -1;

    const sqrtD = Math.sqrt(discriminant);
    let t = (-b - sqrtD) / a;
    if (t < ray.tMin || t > ray.tMax) {
        t = (-b + sqrtD) / a;
        if (t < ray.tMin || t > ray.tMax) return -1;
    }
    return t;
}

/**
 * 射线 × 球（`Vector3` 便利版）。
 * @param ray 射线
 * @param center 球心
 * @param radius 半径
 * @returns 命中距离 `t`；未命中返回 -1
 * @group 数学
 */
export function raySphere(ray: Ray, center: Vector3, radius: number): number {
    return raySphereAt(ray, center.x, center.y, center.z, radius);
}

/**
 * 射线 × AABB（slab 法）。
 *
 * @remarks
 * 刻意**不对 `1/0` 做分支**：`Infinity` 参与 `min/max` 时结果依然正确（标准做法），
 * 分支反而更容易写错轴方向。非单位方向同样成立（`t` 的尺度随方向一起变化）。
 *
 * 返回值语义是**入射距离**（可作为"命中距离下界"，直接用于候选排序与提前终止）：
 * 起点已在盒内时退回 `ray.tMin`（默认 0），而**不是**出射距离。
 * @param ray 射线
 * @param minX AABB 最小 X
 * @param minY AABB 最小 Y
 * @param minZ AABB 最小 Z
 * @param maxX AABB 最大 X
 * @param maxY AABB 最大 Y
 * @param maxZ AABB 最大 Z
 * @returns 命中距离 `t`（进入包围盒的距离，起点在盒内时为 `ray.tMin`）；未命中返回 -1
 * @group 数学
 */
export function rayAabbRange(
    ray: Ray,
    minX: number,
    minY: number,
    minZ: number,
    maxX: number,
    maxY: number,
    maxZ: number
): number {
    const invX = 1 / ray.direction.x;
    const invY = 1 / ray.direction.y;
    const invZ = 1 / ray.direction.z;

    const ox = ray.origin.x;
    const oy = ray.origin.y;
    const oz = ray.origin.z;

    let t1 = (minX - ox) * invX;
    let t2 = (maxX - ox) * invX;
    let tMin = Math.min(t1, t2);
    let tMax = Math.max(t1, t2);

    t1 = (minY - oy) * invY;
    t2 = (maxY - oy) * invY;
    tMin = Math.max(tMin, Math.min(t1, t2));
    tMax = Math.min(tMax, Math.max(t1, t2));

    t1 = (minZ - oz) * invZ;
    t2 = (maxZ - oz) * invZ;
    tMin = Math.max(tMin, Math.min(t1, t2));
    tMax = Math.min(tMax, Math.max(t1, t2));

    if (tMax < tMin) return -1;
    if (tMax < ray.tMin || tMin > ray.tMax) return -1;

    // 起点在包围盒内（tMin 落后于起点）时，域内首个有效距离即 ray.tMin
    return tMin > ray.tMin ? tMin : ray.tMin;
}

/**
 * 射线 × AABB（`Vector3` 便利版）。
 * @param ray 射线
 * @param min AABB 最小角点
 * @param max AABB 最大角点
 * @returns 命中距离 `t`；未命中返回 -1
 * @group 数学
 */
export function rayAabb(ray: Ray, min: Vector3, max: Vector3): number {
    return rayAabbRange(ray, min.x, min.y, min.z, max.x, max.y, max.z);
}

/**
 * 射线 × 三角形（Möller–Trumbore，双面命中）。
 *
 * @remarks
 * 直接接收 9 个分量而不是 3 个 `Vector3`：精确拾取需在三角形循环里调用，
 * 避免为每个三角形构造临时对象。
 *
 * 平行判定使用**尺度无关**判据 `sin²θ = det² / (|e1|²·|p|²) ≤ 1e-16`（即 `|sinθ| ≤ 1e-8`），
 * 因此模型空间下传入未归一化的方向向量（含非均匀缩放带来的量级变化）时依然稳定；
 * 退化三角形（`|e1| = 0`）与零方向会自然落到 `-1`。
 * @param ray 射线
 * @param ax 顶点 A X
 * @param ay 顶点 A Y
 * @param az 顶点 A Z
 * @param bx 顶点 B X
 * @param by 顶点 B Y
 * @param bz 顶点 B Z
 * @param cx 顶点 C X
 * @param cy 顶点 C Y
 * @param cz 顶点 C Z
 * @returns 命中距离 `t`；未命中（平行 / 重心在外 / 超出 `tMin..tMax`）返回 -1
 * @group 数学
 */
export function rayTriangleAt(
    ray: Ray,
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number
): number {
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

    const dx = ray.direction.x, dy = ray.direction.y, dz = ray.direction.z;

    const px = dy * e2z - dz * e2y;
    const py = dz * e2x - dx * e2z;
    const pz = dx * e2y - dy * e2x;

    const det = e1x * px + e1y * py + e1z * pz;

    // 尺度无关的平行判据（用平方比较避免开方）
    const e1LenSq = e1x * e1x + e1y * e1y + e1z * e1z;
    const pLenSq = px * px + py * py + pz * pz;
    if (det * det <= 1e-16 * e1LenSq * pLenSq) return -1;

    const invDet = 1 / det;

    const tx = ray.origin.x - ax;
    const ty = ray.origin.y - ay;
    const tz = ray.origin.z - az;

    const u = (tx * px + ty * py + tz * pz) * invDet;
    if (u < 0 || u > 1) return -1;

    const qx = ty * e1z - tz * e1y;
    const qy = tz * e1x - tx * e1z;
    const qz = tx * e1y - ty * e1x;

    const v = (dx * qx + dy * qy + dz * qz) * invDet;
    if (v < 0 || u + v > 1) return -1;

    const t = (e2x * qx + e2y * qy + e2z * qz) * invDet;
    if (t < ray.tMin || t > ray.tMax) return -1;
    return t;
}

/**
 * 射线 × 三角形（`Vector3` 便利版）。
 * @param ray 射线
 * @param a 顶点 A
 * @param b 顶点 B
 * @param c 顶点 C
 * @returns 命中距离 `t`；未命中返回 -1
 * @group 数学
 */
export function rayTriangle(ray: Ray, a: Vector3, b: Vector3, c: Vector3): number {
    return rayTriangleAt(ray, a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
}

/**
 * 射线 × 线段（带半径的"最近距离"判据，用于线框 / 细管的拾取）。
 *
 * @remarks
 * 把线段视为半径 `radius` 的胶囊，但其**命中位置取最近点**而非入口点：
 * 求解射线与线段之间的最近点，当最近距离 ≤ `radius` 时视为命中，
 * 返回**最近点所在的射线参数 `t`**。
 *
 * 与严格胶囊求交的差别仅在命中位置——真正的入口 `t` 更小，
 * 差值不超过 `radius`（沿射线方向），对像素级拾取可忽略；
 * 换来的是无需解分段二次方程，且不会因 `radius` 极小产生病态根。
 *
 * 求解步骤：
 * 1. 由两个二次型法方程得到无约束 `(t, s)`，`s` 先截断到 `[0, 1]` 并回代求 `t`；
 * 2. 把 `t` 截断到 `[tMin, tMax]`（距离随 `t` 单调，越界时端点最优）；
 * 3. 固定 `t` 反解最优 `s`（同样截断到 `[0, 1]`），计算该点的距离并比较 `radius`。
 *
 * 退化线段（`a == b`）等价于点，转为 {@link rayPointAt}；
 * 方向与线段平行时沿射线距离恒定，取"到线段起点最近"的参数。
 * @param ray 射线
 * @param ax 线段起点 X
 * @param ay 线段起点 Y
 * @param az 线段起点 Z
 * @param bx 线段终点 X
 * @param by 线段终点 Y
 * @param bz 线段终点 Z
 * @param radius 命中半径（`0` 表示要求精确落在线上）
 * @returns 命中距离 `t`；未命中返回 -1
 * @group 数学
 */
export function raySegmentAt(
    ray: Ray,
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    radius: number
): number {
    const dx = ray.direction.x;
    const dy = ray.direction.y;
    const dz = ray.direction.z;
    const a11 = dx * dx + dy * dy + dz * dz;      // |direction|²
    if (!(a11 > 0)) return -1;                    // 零方向

    const ex = bx - ax;
    const ey = by - ay;
    const ez = bz - az;
    const a22 = ex * ex + ey * ey + ez * ez;      // |segment|²
    if (!(a22 > 0)) return rayPointAt(ray, ax, ay, az, radius);

    const rx = ray.origin.x - ax;
    const ry = ray.origin.y - ay;
    const rz = ray.origin.z - az;

    const a12 = dx * ex + dy * ey + dz * ez;      // direction · segment
    const b1 = dx * rx + dy * ry + dz * rz;       // direction · r
    const b2 = ex * rx + ey * ry + ez * rz;       // segment · r

    const det = a11 * a22 - a12 * a12;

    let t: number;
    if (det > 1e-12 * a11 * a22) {                // 非平行
        const invDet = 1 / det;
        const s = -(a11 * b2 + a12 * b1) * invDet;   // 线段参数（未截断）
        if (s <= 0) {
            t = -b1 / a11;
        } else if (s >= 1) {
            t = (a12 - b1) / a11;
        } else {
            t = -(b1 * a22 + a12 * b2) * invDet;
        }
    } else {                                      // 平行：沿射线距离恒定
        t = -b1 / a11;
    }

    // 距离随 t 单调，越界时区间端点即最优
    if (t < ray.tMin) t = ray.tMin;
    else if (t > ray.tMax) t = ray.tMax;

    // 固定 t 后反解最优线段参数 s ∈ [0, 1]
    let s = (b2 + t * a12) / a22;
    if (s < 0) s = 0;
    else if (s > 1) s = 1;

    const px = ax + ex * s;
    const py = ay + ey * s;
    const pz = az + ez * s;

    const vx = ray.origin.x + dx * t - px;
    const vy = ray.origin.y + dy * t - py;
    const vz = ray.origin.z + dz * t - pz;
    const distSq = vx * vx + vy * vy + vz * vz;

    return distSq <= radius * radius ? t : -1;
}

/**
 * 射线 × 线段（`Vector3` 便利版）。
 * @param ray 射线
 * @param a 线段起点
 * @param b 线段终点
 * @param radius 命中半径
 * @returns 命中距离 `t`；未命中返回 -1
 * @group 数学
 */
export function raySegment(ray: Ray, a: Vector3, b: Vector3, radius: number): number {
    return raySegmentAt(ray, a.x, a.y, a.z, b.x, b.y, b.z, radius);
}

/**
 * 射线 × 点（以 `radius` 为半径的球判据，用于点精灵 / 顶点拾取）。
 *
 * @remarks
 * 语义上等价于 {@link raySphereAt}；单独提供是为了让调用点表达意图，
 * 并为将来"屏幕空间点尺寸"等特化留出替换位。
 * @param ray 射线
 * @param x 点 X
 * @param y 点 Y
 * @param z 点 Z
 * @param radius 命中半径
 * @returns 命中距离 `t`；未命中返回 -1
 * @group 数学
 */
export function rayPointAt(ray: Ray, x: number, y: number, z: number, radius: number): number {
    return raySphereAt(ray, x, y, z, radius);
}

/**
 * 射线 × 点（`Vector3` 便利版）。
 * @param ray 射线
 * @param point 点
 * @param radius 命中半径
 * @returns 命中距离 `t`；未命中返回 -1
 * @group 数学
 */
export function rayPoint(ray: Ray, point: Vector3, radius: number): number {
    return raySphereAt(ray, point.x, point.y, point.z, radius);
}

/**
 * 射线 × 平面（`normal · x + d = 0`，与 `math/plane` 的 `Plane` 同号约定）。
 *
 * @remarks
 * 代入射线得 `t = -(normal · origin + d) / (normal · direction)`。
 * `normal` **不要求归一化**：分子与分母同时按 `|normal|` 缩放，`t` 不变；
 * 平行判定使用尺度无关判据 `cos²θ = (n·dir)² / (|n|²·|dir|²) ≤ 1e-16`。
 * @param ray 射线
 * @param normalX 平面法线 X
 * @param normalY 平面法线 Y
 * @param normalZ 平面法线 Z
 * @param d 平面常数项
 * @returns 命中距离 `t`；未命中（平行 / 零向量 / 超出 `tMin..tMax`）返回 -1
 * @group 数学
 */
export function rayPlaneAt(
    ray: Ray,
    normalX: number,
    normalY: number,
    normalZ: number,
    d: number
): number {
    const dx = ray.direction.x;
    const dy = ray.direction.y;
    const dz = ray.direction.z;

    const nLenSq = normalX * normalX + normalY * normalY + normalZ * normalZ;
    const dLenSq = dx * dx + dy * dy + dz * dz;
    if (!(nLenSq > 0) || !(dLenSq > 0)) return -1;

    const denom = normalX * dx + normalY * dy + normalZ * dz;
    if (denom * denom <= 1e-16 * nLenSq * dLenSq) return -1;

    const t = -(normalX * ray.origin.x + normalY * ray.origin.y + normalZ * ray.origin.z + d) / denom;
    if (t < ray.tMin || t > ray.tMax) return -1;
    return t;
}


