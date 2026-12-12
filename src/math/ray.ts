import { Vector3 } from './vector3';

/**
 * 射线（世界空间或模型空间；`t` 是沿 `direction` 的参数距离）。
 *
 * @remarks
 * `direction` **不要求归一化**：`|direction| = 1` 时 `t` 即世界距离；
 * 把世界射线变换到模型空间时，起点按**点**变换（`M⁻¹·origin`），方向按**向量**变换
 * （只用上 3×3，不含平移与 `w` 除法），且**不做归一化**——此时 `t` 与原空间保持同一数值，
 * 可直接与世界距离比较。
 *
 * 相交测试不内联在本类，见 `math/ray-intersect` 的 `raySphereAt` / `rayAabbRange` / `rayTriangleAt` /
 * `raySegmentAt` / `rayPointAt` / `rayPlaneAt`。
 * 统一约定：**未命中返回 `-1`，命中返回 `t`（`tMin ≤ t ≤ tMax`）**。
 * @group 数学
 */
export class Ray {
    /** 射线起点。 */
    public readonly origin = new Vector3(0, 0, 0);
    /** 射线方向（默认指向 `-Z`；不要求归一化，见类说明）。 */
    public readonly direction = new Vector3(0, 0, -1);
    /** 最近命中距离下限（默认 0）。 */
    public tMin = 0;
    /** 最远命中距离上限（默认无穷大）。 */
    public tMax = Infinity;

    /**
     * 设置射线参数。
     * @param origin 起点
     * @param direction 方向（不要求归一化，见类说明）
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

