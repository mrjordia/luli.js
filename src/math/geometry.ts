import { Sphere } from './sphere';
import * as Algebra from './algebra';
import { Vector3 } from './vector3';
import { Matrix44 } from './matrix44';
import { Frustum, FrustumPlane } from './frustum';
import { Plane } from './plane';
import { Aabb } from './aabb';

export const ORIGIN = new Vector3(0, 0, 0);
export const UP = new Vector3(0, 1, 0);
export const DOWN = new Vector3(0, -1, 0);
export const LEFT = new Vector3(-1, 0, 0);
export const RIGHT = new Vector3(1, 0, 0);
export const FRONT = new Vector3(0, 0, 1);
export const BACK = new Vector3(0, 0, -1);
export const FRONTWARD = new Vector3(0, 0, -1);
export const BACKWARD = new Vector3(0, 0, 1);

export class Geometry {

    private static _rowX = new Vector3();
    private static _rowY = new Vector3();
    private static _rowZ = new Vector3();
    private static _center = new Vector3();
    private static _plane = new Plane();
    private static _normal = new Vector3();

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

    public static frustumContainsSphere(frustum: Frustum, sphere: Sphere): boolean {
        const se = sphere.elements;
        const fe = frustum.elements;
        for (let i = 0; i < fe.length; i += 4) {
            const dist = fe[i] * se[0] + fe[i + 1] * se[1] + fe[i + 2] * se[2] + fe[i + 3];
            if (dist < -se[3]) return false;
        }
        return true;
    }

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