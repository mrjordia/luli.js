import { Sphere } from './sphere';
import * as Algebra from './algebra';
import { Vector3 } from './vector3';
import { Matrix44 } from './matrix44';
import { Frustum, FrustumPlane } from './frustum';
import { Plane } from './plane';
import { Aabb } from './aabb';

/** 世界坐标系原点 `(0, 0, 0)`。 */
export const ORIGIN = new Vector3(0, 0, 0);
/** `+Y` 方向单位向量。 */
export const UP = new Vector3(0, 1, 0);
/** `-Y` 方向单位向量。 */
export const DOWN = new Vector3(0, -1, 0);
/** `-X` 方向单位向量。 */
export const LEFT = new Vector3(-1, 0, 0);
/** `+X` 方向单位向量。 */
export const RIGHT = new Vector3(1, 0, 0);
/** `+Z` 方向单位向量（正面朝向）。 */
export const FRONT = new Vector3(0, 0, 1);
/** `-Z` 方向单位向量（背面朝向）。 */
export const BACK = new Vector3(0, 0, -1);
/** 前向单位向量（`-Z`，常用于相机朝向）。 */
export const FRONTWARD = new Vector3(0, 0, -1);
/** 后向单位向量（`+Z`）。 */
export const BACKWARD = new Vector3(0, 0, 1);

/**
 * 几何计算工具集（静态方法）。
 *
 * @remarks
 * 提供视锥剔除、包围体（球 / AABB）构建等常用几何算法；
 * 均为纯计算，内部复用临时对象以避免频繁分配。
 * @group 数学
 */
export class Geometry {

    private static _rowX = new Vector3();
    private static _rowY = new Vector3();
    private static _rowZ = new Vector3();
    private static _center = new Vector3();
    private static _plane = new Plane();
    private static _normal = new Vector3();

    /**
     * 判断带世界变换的 AABB 是否与视锥相交（保守测试）。
     *
     * @remarks
     * AABB 以「世界矩阵 + 半边长」隐式表达；对 6 个裁剪面逐一做分离轴测试。
     * 结果为「可能可见」：返回 `true` 不保证一定可见，但返回 `false` 一定不可见。
     * @param worldMatrix 物体世界矩阵
     * @param halfExt AABB 半边长（本地空间）
     * @param frustum 视锥
     * @returns 若 AABB 完全位于某个裁剪面外侧则返回 `false`
     */
    public static aabbFrustumIntersect(worldMatrix: Matrix44, halfExt: Vector3, frustum: Frustum): boolean {
        const wm = worldMatrix.elements;
        const rowX = Algebra.Set3(this._rowX, wm[0], wm[1], wm[2]);
        const rowY = Algebra.Set3(this._rowY, wm[4], wm[5], wm[6]);
        const rowZ = Algebra.Set3(this._rowZ, wm[8], wm[9], wm[10]);

        const center = Algebra.Set3(this._center, wm[12], wm[13], wm[14]);
        const extendX = Math.abs(rowX.x * halfExt.x) + Math.abs(rowY.x * halfExt.y) + Math.abs(rowZ.x * halfExt.z);
        const extendY = Math.abs(rowX.y * halfExt.x) + Math.abs(rowY.y * halfExt.y) + Math.abs(rowZ.y * halfExt.z);
        const extendZ = Math.abs(rowX.z * halfExt.x) + Math.abs(rowY.z * halfExt.y) + Math.abs(rowZ.z * halfExt.z);

        const p = this._plane;
        const n = this._normal;
        const fps = [FrustumPlane.NEAR, FrustumPlane.FAR, FrustumPlane.LEFT, FrustumPlane.RIGHT, FrustumPlane.TOP, FrustumPlane.BOTTOM];
        for (const fp of fps) {
            frustum.getPlane(fp, p);
            p.getNormal(n);
            const d = Algebra.Dot(n, center) + p.d;
            const r = extendX * Math.abs(n.x) + extendY * Math.abs(n.y) + extendZ * Math.abs(n.z);
            if (d < -r) {
                return false;
            }
        }
        return true;
    }

    /**
     * 由顶点位置数组计算包围球。
     *
     * @remarks
     * 球心取 AABB 中心，半径取到最远顶点的距离（非最紧包围，但计算快，足够用于剔除）。
     * @param positions 顶点位置（每 3 个数一个点，通常为 `xyzxyz...`）
     * @param out 输出包围球
     * @returns 写入结果后的 `out`
     */
    public static computeBoundingSphereFromPositions(positions: Float32Array, out: Sphere): Sphere {
        if (positions.length < 3) {
            return Algebra.Set4(out, 0, 0, 0, 0);
        }

        let minX = positions[0], minY = positions[1], minZ = positions[2];
        let maxX = positions[0], maxY = positions[1], maxZ = positions[2];

        const count = positions.length / 3;
        for (let i = 1; i < count; i++) {
            const idx = i * 3;
            const x = positions[idx];
            const y = positions[idx + 1];
            const z = positions[idx + 2];
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            minZ = Math.min(minZ, z);

            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
            maxZ = Math.max(maxZ, z);
        }

        const cx = (minX + maxX) * 0.5;
        const cy = (minY + maxY) * 0.5;
        const cz = (minZ + maxZ) * 0.5;

        let maxDistSq = 0;
        for (let i = 0; i < count; i++) {
            const idx = i * 3;
            const x = positions[idx] - cx;
            const y = positions[idx + 1] - cy;
            const z = positions[idx + 2] - cz;
            const distSq = x * x + y * y + z * z;
            if (distSq > maxDistSq) {
                maxDistSq = distSq;
            }
        }
        const radius = Math.sqrt(maxDistSq);
        return Algebra.Set4(out, cx, cy, cz, radius);
    }

    /**
     * 由一组点计算包围球。
     *
     * @remarks
     * 算法与 {@link Geometry.computeBoundingSphereFromPositions} 相同，输入为 `Vector3` 数组。
     * @param points 点集合
     * @param out 输出包围球
     * @returns 写入结果后的 `out`
     */
    public static computeBoundingSphereFromVectors(points: Vector3[], out: Sphere): Sphere {
        if (points.length === 0) {
            return Algebra.Set4(out, 0, 0, 0, 0);
        }
        let minX = points[0].x, minY = points[0].y, minZ = points[0].z;
        let maxX = points[0].x, maxY = points[0].y, maxZ = points[0].z;

        for (const p of points) {
            minX = Math.min(minX, p.x);
            minY = Math.min(minY, p.y);
            minZ = Math.min(minZ, p.z);

            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
            maxZ = Math.max(maxZ, p.z);
        }
        const cx = (minX + maxX) * 0.5;
        const cy = (minY + maxY) * 0.5;
        const cz = (minZ + maxZ) * 0.5;

        let maxDistSq = 0;
        for (const p of points) {
            const dx = p.x - cx;
            const dy = p.y - cy;
            const dz = p.z - cz;
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq > maxDistSq) {
                maxDistSq = distSq;
            }
        }
        const radius = Math.sqrt(maxDistSq);
        return Algebra.Set4(out, cx, cy, cz, radius);
    }

    /**
     * 判断球是否在视锥内（保守，用于剔除粗筛）。
     * @param frustum 视锥
     * @param sphere 包围球
     * @returns 若球完全位于任一裁剪面外侧则返回 `false`
     */
    public static frustumContainsSphere(frustum: Frustum, sphere: Sphere): boolean {
        const se = sphere.elements;
        const fe = frustum.elements;
        for (let i = 0; i < fe.length; i += 4) {
            const dist = fe[i] * se[0] + fe[i + 1] * se[1] + fe[i + 2] * se[2] + fe[i + 3];
            if (dist < -se[3]) return false;
        }
        return true;
    }

    /**
     * 由顶点位置数组计算轴对齐包围盒（AABB）。
     * @param positions 顶点位置（每 3 个数一个点）
     * @param out 输出 AABB
     * @returns 写入结果后的 `out`
     */
    public static computeAabbFromPositions(positions: Float32Array | number[], out: Aabb): Aabb {
        const len = positions.length;
        if (len < 3) {
            return Algebra.Set6(out, 0, 0, 0, 0, 0, 0);
        }

        let minX = positions[0];
        let minY = positions[1];
        let minZ = positions[2];
        let maxX = positions[0];
        let maxY = positions[1];
        let maxZ = positions[2];

        for (let i = 3; i < len; i += 3) {
            const x = positions[i];
            const y = positions[i + 1];
            const z = positions[i + 2];

            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (z < minZ) minZ = z;

            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            if (z > maxZ) maxZ = z;
        }

        return Algebra.Set6(out, minX, minY, minZ, maxX, maxY, maxZ);
    }

}