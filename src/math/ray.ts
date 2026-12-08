import { Vector3 } from './vector3';

/**
 * 射线（世界空间；`direction` 应为单位向量，`t` 即世界距离）。
 *
 * 引擎此前**没有任何相交测试**（ADR-0004 §2.2 第 6 条），空间索引与拾取都依赖这里。
 * 约定：所有 `ray*` 函数**未命中返回 -1**，命中返回 `t`（`tMin ≤ t ≤ tMax`）。
 * @group 数学
 */
export class Ray {
    /** 射线起点（世界空间）。 */
    public readonly origin = new Vector3(0, 0, 0);
    /** 射线方向（应为单位向量，默认指向 `-Z`）。 */
    public readonly direction = new Vector3(0, 0, -1);
    /** 最近命中距离下限（默认 0）。 */
    public tMin = 0;
    /** 最远命中距离上限（默认无穷大）。 */
    public tMax = Infinity;

    /**
     * 设置射线参数（`direction` 应已归一化）。
     * @param origin 起点
     * @param direction 方向（单位向量）
     * @param tMin 最近距离下限，默认 0
     * @param tMax 最远距离上限，默认无穷大
     * @returns 自身，支持链式调用
     */
    public set(origin: Vector3, direction: Vector3, tMin = 0, tMax = Infinity): Ray {
        this.origin.x = origin.x;
        this.origin.y = origin.y;
        this.origin.z = origin.z;
        this.direction.x = direction.x;
        this.direction.y = direction.y;
        this.direction.z = direction.z;
        this.tMin = tMin;
        this.tMax = tMax;
        return this;
    }

    /**
     * 复制另一条射线的全部参数。
     * @param other 源射线
     * @returns 自身，支持链式调用
     */
    public copy(other: Ray): Ray {
        return this.set(other.origin, other.direction, other.tMin, other.tMax);
    }

    /** 取射线上一点：`origin + direction * t` */
    public getPointAt(t: number, out: Vector3): Vector3 {
        out.x = this.origin.x + this.direction.x * t;
        out.y = this.origin.y + this.direction.y * t;
        out.z = this.origin.z + this.direction.z * t;
        return out;
    }
}

/**
 * 射线 × 球（几何解法，假设 `direction` 已归一化）。
 *
 * @remarks
 * `oc = o - c`，`b = dot(oc, d)`，`c² = dot(oc,oc) - r²`；先取近交点，越界再取远交点。
 * @param ray 射线
 * @param centerX 球心 X
 * @param centerY 球心 Y
 * @param centerZ 球心 Z
 * @param radius 半径
 * @returns 命中距离 `t`；未命中返回 -1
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

    const b = ox * ray.direction.x + oy * ray.direction.y + oz * ray.direction.z;
    const c = ox * ox + oy * oy + oz * oz - radius * radius;
    const discriminant = b * b - c;
    if (discriminant < 0) return -1;

    const sqrtD = Math.sqrt(discriminant);
    let t = -b - sqrtD;
    if (t < ray.tMin || t > ray.tMax) {
        t = -b + sqrtD;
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
 * 分支反而更容易写错轴方向。
 * @param ray 射线
 * @param minX AABB 最小 X
 * @param minY AABB 最小 Y
 * @param minZ AABB 最小 Z
 * @param maxX AABB 最大 X
 * @param maxY AABB 最大 Y
 * @param maxZ AABB 最大 Z
 * @returns 命中距离 `t`（进入包围盒的距离）；未命中返回 -1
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

    return tMin >= ray.tMin ? tMin : tMax;
}

/**
 * 射线 × AABB（`Vector3` 便利版；`min` 取 xyz 最小值、`max` 取最大值）。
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
 * @returns 命中距离 `t`；未命中返回 -1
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
    if (det > -1e-8 && det < 1e-8) return -1;      // 射线与三角形平行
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
