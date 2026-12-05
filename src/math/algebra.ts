import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";
import { Vector3 } from './vector3';
import { Quaternion } from './quaternion';
import { Vector2 } from "./vector2";
import { Color3 } from './color3';
import { Color4 } from './color4';
import { Matrix33 } from "./matrix33";
import { Matrix44 } from "./matrix44";
import { Frustum, FrustumPlane } from "./frustum";
import { Vector4 } from "./vector4";
import { Sphere } from "./sphere";
import { Aabb } from "./aabb";
import { Plane } from './plane';

export const EPSILON = 1E-9;
export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;

export type Element6 = Aabb;
export type Element4 = Vector4 | Color4 | Quaternion | Sphere | Plane;
export type Element3 = Vector3 | Color3;

/**
 * 使用右手系，列主序
 *    +Y|
 *      |  
 *      | 
 *      |________+X
 *     /
 *    /+Z
 *
 * 纯 ES 模块函数集合（具名导出 + 首字母大写）。
 * 消费方通过 `import * as Algebra` 使用 `Algebra.Set3(...)` 这一历史调用形态。
 */

const _tv0 = new Vector3(0, 0, 0);
const _tv1 = new Vector3(0, 0, 0);
const _tv2 = new Vector3(0, 0, 0);
const _tv3 = new Vector3(0, 0, 0);
const _tv4 = new Vector3(0, 0, 0);
const _tv5 = new Vector3(0, 0, 0);
const _tv6 = new Vector3(0, 0, 0);
const _tv10 = new Vector3(0, 0, 0);
const _tv11 = new Vector3(0, 0, 0);
const _tv12 = new Vector3(0, 0, 0);
const _tv13 = new Vector3(0, 0, 0);
const _tv14 = new Vector3(0, 0, 0);
const _tv15 = new Vector3(0, 0, 0);
const _tq0 = new Quaternion(0, 0, 0, 1);
const _tm0 = new Matrix33();
const _tm1 = new Matrix33();
const _tm2 = new Matrix44();
const _tm3 = new Matrix33();

export function Add<T extends AbstractAlgebraPrimitive>(a: T, b: T, out: T): T {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] + belements[i];
    }
    return out;
}

export function AngleTo(v: Vector3, target: Vector3): number {
    const temp1 = _tv4;
    const temp2 = _tv5;
    Normalize(v, temp1);
    Normalize(target, temp2);
    const dot = Dot(temp1, temp2);
    return Math.acos(Math.min(Math.max(dot, -1), 1));
}

export function AxisAngleToQuat(normalizedAxis: Vector3, angle: number, out: Quaternion): Quaternion {
    const outelements = out.elements, normalizedAxisElements = normalizedAxis.elements;
    const halfAngle = angle * 0.5;
    const sinHalf = Math.sin(halfAngle);
    const cosHalf = Math.cos(halfAngle);

    outelements[0] = normalizedAxisElements[0] * sinHalf;
    outelements[1] = normalizedAxisElements[1] * sinHalf;
    outelements[2] = normalizedAxisElements[2] * sinHalf;
    outelements[3] = cosHalf;
    return out;
}

export function AxisAngleToMat33(axis: Vector3, angle: number, out: Matrix33): Matrix33 {
    const x = axis.x, y = axis.y, z = axis.z;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const t = 1 - c;

    const tx = t * x, ty = t * y, tz = t * z;
    const txy = tx * y, txz = tx * z, tyz = ty * z;
    const sz = s * z, sx = s * x, sy = s * y;

    return Set9(
        out,
        tx * x + c, txy + sz, txz - sy,
        txy - sz, ty * y + c, tyz + sx,
        txz + sy, tyz - sx, tz * z + c
    );
}

export function ComposeMat33AndTranslation(mat33: Matrix33, translation: Vector3, out: Matrix44): Matrix44 {
    const m33e = mat33.elements;
    const tx = translation.x, ty = translation.y, tz = translation.z;

    return Set16(
        out,
        m33e[0], m33e[1], m33e[2], 0,
        m33e[3], m33e[4], m33e[5], 0,
        m33e[6], m33e[7], m33e[8], 0,
        tx, ty, tz, 1
    );
}

export function ComposeMat44(scale: Vector3, rotation: Quaternion, translation: Vector3, out: Matrix44): Matrix44 {
    const sx = scale.x, sy = scale.y, sz = scale.z;
    const tx = translation.x, ty = translation.y, tz = translation.z;
    const qx = rotation.x, qy = rotation.y, qz = rotation.z, qw = rotation.w;

    const xx = qx * qx * 2, yy = qy * qy * 2, zz = qz * qz * 2;
    const xy = qx * qy * 2, xz = qx * qz * 2, yz = qy * qz * 2;
    const xw = qx * qw * 2, yw = qy * qw * 2, zw = qz * qw * 2;

    const c0r0 = (1 - yy - zz) * sx;
    const c0r1 = (xy + zw) * sx;
    const c0r2 = (xz - yw) * sx;

    const c1r0 = (xy - zw) * sy;
    const c1r1 = (1 - xx - zz) * sy;
    const c1r2 = (yz + xw) * sy;

    const c2r0 = (xz + yw) * sz;
    const c2r1 = (yz - xw) * sz;
    const c2r2 = (1 - xx - yy) * sz;

    return Set16(
        out,
        c0r0, c0r1, c0r2, 0,
        c1r0, c1r1, c1r2, 0,
        c2r0, c2r1, c2r2, 0,
        tx, ty, tz, 1
    );
}

export function Copy<T extends AbstractAlgebraPrimitive>(a: T, out: T): T {
    out.elements.set(a.elements);
    return out;
}

export function Cross(a: Vector3, b: Vector3, out: Vector3): Vector3 {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    const ax = aelements[0], ay = aelements[1], az = aelements[2];
    const bx = belements[0], by = belements[1], bz = belements[2];
    outelements[0] = ay * bz - az * by;
    outelements[1] = az * bx - ax * bz;
    outelements[2] = ax * by - ay * bx;
    return out;
}

export function Conjugate(target: Quaternion, out: Quaternion): Quaternion {
    const targetElements = target.elements, outelements = out.elements;
    outelements[3] = targetElements[3];
    outelements[0] = -targetElements[0];
    outelements[1] = -targetElements[1];
    outelements[2] = -targetElements[2];
    return out;
}

export function DecomposeMat44(mat44: Matrix44, outScale: Vector3, outRotation: Quaternion, outTranslation: Vector3): void {
    const e = mat44.elements;

    outTranslation.x = e[12];
    outTranslation.y = e[13];
    outTranslation.z = e[14];

    const xAxisRaw = _tv10;
    const yAxisRaw = _tv11;
    const zAxisRaw = _tv12;

    Set3(xAxisRaw, e[0], e[1], e[2]);
    Set3(yAxisRaw, e[4], e[5], e[6]);
    Set3(zAxisRaw, e[8], e[9], e[10]);

    const determinant =
        e[0] * (e[5] * e[10] - e[9] * e[6]) -
        e[4] * (e[1] * e[10] - e[9] * e[2]) +
        e[8] * (e[1] * e[6] - e[5] * e[2]);
    const sx = Length(xAxisRaw) * (determinant < 0 ? -1 : 1);
    const sy = Length(yAxisRaw);
    const sz = Length(zAxisRaw);
    outScale.x = Math.abs(sx) < EPSILON ? 1 : sx;
    outScale.y = Math.abs(sy) < EPSILON ? 1 : sy;
    outScale.z = Math.abs(sz) < EPSILON ? 1 : sz;

    const tempMat44 = _tm2;
    Set16(
        tempMat44,
        e[0] / outScale.x, e[1] / outScale.x, e[2] / outScale.x, 0,
        e[4] / outScale.y, e[5] / outScale.y, e[6] / outScale.y, 0,
        e[8] / outScale.z, e[9] / outScale.z, e[10] / outScale.z, 0,
        e[12], e[13], e[14], e[15]
    );

    const pureRotMat33 = _tm3;
    ExtractMat33(tempMat44, pureRotMat33);

    Mat33ToQuat(pureRotMat33, outRotation);
    Normalize(outRotation, outRotation);
}

export function DivideScalar<T extends AbstractAlgebraPrimitive>(a: T, b: number, out: T): T {
    return Math.abs(b) < EPSILON ? Zero(out) : MultiplyScalar(a, 1 / b, out);
}

export function DistanceSq<T extends AbstractAlgebraPrimitive>(a: T, b: T): number {
    const aelements = a.elements, belements = b.elements;
    let sum = 0;
    for (let i = 0; i < aelements.length; i++) {
        const delta = aelements[i] - belements[i];
        sum += delta * delta;
    }
    return sum;
}

export function Distance<T extends AbstractAlgebraPrimitive>(a: T, b: T): number {
    const lsq = DistanceSq(a, b);
    return lsq < EPSILON ? 0 : Math.sqrt(lsq);
}

export function Dot<T extends AbstractAlgebraPrimitive>(a: T, b: T): number {
    const aelements = a.elements, belements = b.elements;
    let sum = 0;
    for (let i = 0; i < aelements.length; i++) {
        sum += aelements[i] * belements[i];
    }
    return sum;
}

export function Equals<T extends AbstractAlgebraPrimitive>(a: T, b: T): boolean {
    const aelements = a.elements, belements = b.elements;
    for (let i = 0; i < aelements.length; i++) {
        const delta = Math.abs(aelements[i] - belements[i]);
        if (delta > EPSILON) {
            return false;
        }
    }
    return true;
}

export function ExtractMat33(mat44: Matrix44, out: Matrix33): Matrix33 {
    const m = mat44.elements;

    return Set9(
        out,
        m[0], m[1], m[2],
        m[4], m[5], m[6],
        m[8], m[9], m[10]
    );
}

export function FrustumFromViewProjection(frustum: Frustum, viewProj: Matrix44): void {
    const m = viewProj.elements;
    const p = frustum;
    const v = _tv6;
    let il = 0;

    Set3(v, m[3] + m[0], m[7] + m[4], m[11] + m[8]);
    il = Normalize(v, v);
    p.setPlane(FrustumPlane.LEFT, v.x, v.y, v.z, (m[15] + m[12]) * il);

    Set3(v, m[3] - m[0], m[7] - m[4], m[11] - m[8]);
    il = Normalize(v, v);
    p.setPlane(FrustumPlane.RIGHT, v.x, v.y, v.z, (m[15] - m[12]) * il);

    Set3(v, m[3] + m[1], m[7] + m[5], m[11] + m[9]);
    il = Normalize(v, v);
    p.setPlane(FrustumPlane.BOTTOM, v.x, v.y, v.z, (m[15] + m[13]) * il);

    Set3(v, m[3] - m[1], m[7] - m[5], m[11] - m[9]);
    il = Normalize(v, v);
    p.setPlane(FrustumPlane.TOP, v.x, v.y, v.z, (m[15] - m[13]) * il);

    Set3(v, m[2], m[6], m[10]);
    il = Normalize(v, v);
    p.setPlane(FrustumPlane.NEAR, v.x, v.y, v.z, m[14] * il);

    Set3(v, m[3] - m[2], m[7] - m[6], m[11] - m[10]);
    il = Normalize(v, v);
    p.setPlane(FrustumPlane.FAR, v.x, v.y, v.z, (m[15] - m[14]) * il);
}

export function IdentityQuat(target: Quaternion): Quaternion {
    Set4(target, 0, 0, 0, 1);
    return target;
}

export function IdentityMat44(target: Matrix44): Matrix44 {
    Set16(target, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    return target;
}

export function InverseQuat(target: Quaternion, out: Quaternion): Quaternion {
    const lenSq = LengthSq(target);
    if (lenSq < EPSILON) return IdentityQuat(out);
    Conjugate(target, out);
    return DivideScalar(out, lenSq, out);
}

export function InvertMat33(target: Matrix33, out: Matrix33): Matrix33 {
    const e = target.elements;
    const c0r0 = e[0], c0r1 = e[1], c0r2 = e[2];
    const c1r0 = e[3], c1r1 = e[4], c1r2 = e[5];
    const c2r0 = e[6], c2r1 = e[7], c2r2 = e[8];

    const m00 = c0r0, m01 = c1r0, m02 = c2r0;
    const m10 = c0r1, m11 = c1r1, m12 = c2r1;
    const m20 = c0r2, m21 = c1r2, m22 = c2r2;

    const det = m00 * (m11 * m22 - m12 * m21) - m01 * (m10 * m22 - m12 * m20) + m02 * (m10 * m21 - m11 * m20);
    if (Math.abs(det) < EPSILON) {
        console.error("Matrix33: 矩阵不可逆（行列式为0）");
        return Set9(out, 1, 0, 0, 0, 1, 0, 0, 0, 1);
    }
    const invDet = 1 / det;

    return Set9(
        out,
        (m11 * m22 - m12 * m21) * invDet, (m12 * m20 - m10 * m22) * invDet, (m10 * m21 - m11 * m20) * invDet,
        (m02 * m21 - m01 * m22) * invDet, (m00 * m22 - m02 * m20) * invDet, (m01 * m20 - m00 * m21) * invDet,
        (m01 * m12 - m02 * m11) * invDet, (m02 * m10 - m00 * m12) * invDet, (m00 * m11 - m01 * m10) * invDet
    );
}

export function InvertAffine(target: Matrix44, out: Matrix44): Matrix44 {
    const e = target.elements;
    const c0r0 = e[0], c0r1 = e[1], c0r2 = e[2];
    const c1r0 = e[4], c1r1 = e[5], c1r2 = e[6];
    const c2r0 = e[8], c2r1 = e[9], c2r2 = e[10];
    const tx = e[12], ty = e[13], tz = e[14];

    const mat33 = _tm0;
    Set9(mat33, c0r0, c0r1, c0r2, c1r0, c1r1, c1r2, c2r0, c2r1, c2r2);
    const invMat33 = _tm1;
    InvertMat33(mat33, invMat33);

    const inv33e = invMat33.elements;
    const invTx = -(inv33e[0] * tx + inv33e[3] * ty + inv33e[6] * tz);
    const invTy = -(inv33e[1] * tx + inv33e[4] * ty + inv33e[7] * tz);
    const invTz = -(inv33e[2] * tx + inv33e[5] * ty + inv33e[8] * tz);

    return Set16(
        out,
        inv33e[0], inv33e[1], inv33e[2], 0,
        inv33e[3], inv33e[4], inv33e[5], 0,
        inv33e[6], inv33e[7], inv33e[8], 0,
        invTx, invTy, invTz, 1
    );
}

export function InvertMat44(target: Matrix44, out: Matrix44): Matrix44 {
    const m = target.elements;
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
    const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
    const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
    const a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];

    const b00 = a11 * a22 * a33 - a11 * a23 * a32 - a21 * a12 * a33 + a21 * a13 * a32 + a31 * a12 * a23 - a31 * a13 * a22;
    const b01 = -a01 * a22 * a33 + a01 * a23 * a32 + a21 * a02 * a33 - a21 * a03 * a32 - a31 * a02 * a23 + a31 * a03 * a22;
    const b02 = a01 * a12 * a33 - a01 * a13 * a32 - a11 * a02 * a33 + a11 * a03 * a32 + a31 * a02 * a13 - a31 * a03 * a12;
    const b03 = -a01 * a12 * a23 + a01 * a13 * a22 + a11 * a02 * a23 - a11 * a03 * a22 - a21 * a02 * a13 + a21 * a03 * a12;

    const b10 = -a10 * a22 * a33 + a10 * a23 * a32 + a20 * a12 * a33 - a20 * a13 * a32 - a30 * a12 * a23 + a30 * a13 * a22;
    const b11 = a00 * a22 * a33 - a00 * a23 * a32 - a20 * a02 * a33 + a20 * a03 * a32 + a30 * a02 * a23 - a30 * a03 * a22;
    const b12 = -a00 * a12 * a33 + a00 * a13 * a32 + a10 * a02 * a33 - a10 * a03 * a32 - a30 * a02 * a13 + a30 * a03 * a12;
    const b13 = a00 * a12 * a23 - a00 * a13 * a22 - a10 * a02 * a23 + a10 * a03 * a22 + a20 * a02 * a13 - a20 * a03 * a12;

    const b20 = a10 * a21 * a33 - a10 * a23 * a31 - a20 * a11 * a33 + a20 * a13 * a31 + a30 * a11 * a23 - a30 * a13 * a21;
    const b21 = -a00 * a21 * a33 + a00 * a23 * a31 + a20 * a01 * a33 - a20 * a03 * a31 - a30 * a01 * a23 + a30 * a03 * a21;
    const b22 = a00 * a11 * a33 - a00 * a13 * a31 - a10 * a01 * a33 + a10 * a03 * a31 + a30 * a01 * a13 - a30 * a03 * a11;
    const b23 = -a00 * a11 * a23 + a00 * a13 * a21 + a10 * a01 * a23 - a10 * a03 * a21 - a20 * a01 * a13 + a20 * a03 * a11;

    const b30 = -a10 * a21 * a32 + a10 * a22 * a31 + a20 * a11 * a32 - a20 * a12 * a31 - a30 * a11 * a22 + a30 * a12 * a21;
    const b31 = a00 * a21 * a32 - a00 * a22 * a31 - a20 * a01 * a32 + a20 * a02 * a31 + a30 * a01 * a22 - a30 * a02 * a21;
    const b32 = -a00 * a11 * a32 + a00 * a12 * a31 + a10 * a01 * a32 - a10 * a02 * a31 - a30 * a01 * a12 + a30 * a02 * a11;
    const b33 = a00 * a11 * a22 - a00 * a12 * a21 - a10 * a01 * a22 + a10 * a02 * a21 + a20 * a01 * a12 - a20 * a02 * a11;

    const det = a00 * b00 + a01 * b10 + a02 * b20 + a03 * b30;
    if (Math.abs(det) < EPSILON) {
        console.error("Matrix44: 矩阵不可逆,行列式接近0");
        return IdentityMat44(out);
    }
    const invDet = 1.0 / det;

    return Set16(
        out,
        b00 * invDet, b01 * invDet, b02 * invDet, b03 * invDet,
        b10 * invDet, b11 * invDet, b12 * invDet, b13 * invDet,
        b20 * invDet, b21 * invDet, b22 * invDet, b23 * invDet,
        b30 * invDet, b31 * invDet, b32 * invDet, b33 * invDet
    );
}

export function Lerp<T extends AbstractAlgebraPrimitive>(a: T, b: T, t: number, out: T): T {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] + (belements[i] - aelements[i]) * t;
    }
    return out;
}

export function LengthSq<T extends AbstractAlgebraPrimitive>(a: T): number {
    const aelements = a.elements;
    let sum = 0;
    for (let i = 0; i < aelements.length; i++) {
        sum += aelements[i] * aelements[i];
    }
    return sum;
}

export function Length<T extends AbstractAlgebraPrimitive>(a: T): number {
    const lsq = LengthSq(a);
    return lsq < EPSILON ? 0 : Math.sqrt(lsq);
}

export function LookAtMat44(eye: Vector3, target: Vector3, up: Vector3, out: Matrix44): Matrix44 {
    const zAxis = _tv13;
    Sub(eye, target, zAxis);
    if (LengthSq(zAxis) < EPSILON) {
        console.error("eye 与 target 重合!");
        Set3(zAxis, 0, 0, 1);
    }
    Normalize(zAxis, zAxis);
    const xAxis = _tv14;
    Cross(up, zAxis, xAxis);
    if (LengthSq(xAxis) < EPSILON) {
        const fallbackUp = Set3(_tv0, zAxis.x + 1, zAxis.y + 1, zAxis.z + 1);
        Cross(fallbackUp, zAxis, xAxis);
    }
    Normalize(xAxis, xAxis);

    const yAxis = _tv15;
    Cross(zAxis, xAxis, yAxis);
    Normalize(yAxis, yAxis);

    const tx = -Dot(xAxis, eye);
    const ty = -Dot(yAxis, eye);
    const tz = -Dot(zAxis, eye);

    return Set16(
        out,
        xAxis.x, yAxis.x, zAxis.x, 0,
        xAxis.y, yAxis.y, zAxis.y, 0,
        xAxis.z, yAxis.z, zAxis.z, 0,
        tx, ty, tz, 1
    );
}

export function MultiplyScalar<T extends AbstractAlgebraPrimitive>(a: T, b: number, out?: T): T {
    const ot = out ?? a;
    const aelements = a.elements, outelements = ot.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] * b;
    }
    return ot;
}

export function MultiplyQuat(a: Quaternion, b: Quaternion, out: Quaternion): Quaternion {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    const ax = aelements[0], ay = aelements[1], az = aelements[2], aw = aelements[3];
    const bx = belements[0], by = belements[1], bz = belements[2], bw = belements[3];
    outelements[0] = ax * bw + aw * bx + ay * bz - az * by;
    outelements[1] = ay * bw + aw * by + az * bx - ax * bz;
    outelements[2] = az * bw + aw * bz + ax * by - ay * bx;
    outelements[3] = aw * bw - ax * bx - ay * by - az * bz;
    return out;
}

export function MultiplyMat33(a: Matrix33, b: Matrix33, out: Matrix33): Matrix33 {
    const a_c0r0 = a.elements[0], a_c0r1 = a.elements[1], a_c0r2 = a.elements[2];
    const a_c1r0 = a.elements[3], a_c1r1 = a.elements[4], a_c1r2 = a.elements[5];
    const a_c2r0 = a.elements[6], a_c2r1 = a.elements[7], a_c2r2 = a.elements[8];

    const b_c0r0 = b.elements[0], b_c0r1 = b.elements[1], b_c0r2 = b.elements[2];
    const b_c1r0 = b.elements[3], b_c1r1 = b.elements[4], b_c1r2 = b.elements[5];
    const b_c2r0 = b.elements[6], b_c2r1 = b.elements[7], b_c2r2 = b.elements[8];

    const c0r0 = a_c0r0 * b_c0r0 + a_c1r0 * b_c1r0 + a_c2r0 * b_c2r0;
    const c0r1 = a_c0r1 * b_c0r0 + a_c1r1 * b_c1r0 + a_c2r1 * b_c2r0;
    const c0r2 = a_c0r2 * b_c0r0 + a_c1r2 * b_c1r0 + a_c2r2 * b_c2r0;

    const c1r0 = a_c0r0 * b_c0r1 + a_c1r0 * b_c1r1 + a_c2r0 * b_c2r1;
    const c1r1 = a_c0r1 * b_c0r1 + a_c1r1 * b_c1r1 + a_c2r1 * b_c2r1;
    const c1r2 = a_c0r2 * b_c0r1 + a_c1r2 * b_c1r1 + a_c2r2 * b_c2r1;

    const c2r0 = a_c0r0 * b_c0r2 + a_c1r0 * b_c1r2 + a_c2r0 * b_c2r2;
    const c2r1 = a_c0r1 * b_c0r2 + a_c1r1 * b_c1r2 + a_c2r1 * b_c2r2;
    const c2r2 = a_c0r2 * b_c0r2 + a_c1r2 * b_c1r2 + a_c2r2 * b_c2r2;

    return Set9(
        out,
        c0r0, c0r1, c0r2,
        c1r0, c1r1, c1r2,
        c2r0, c2r1, c2r2
    );
}

export function MultiplyMat44(a: Matrix44, b: Matrix44, out: Matrix44): Matrix44 {
    const aEle = a.elements;
    const bEle = b.elements;

    const a0 = aEle[0], a1 = aEle[4], a2 = aEle[8], a3 = aEle[12];
    const a4 = aEle[1], a5 = aEle[5], a6 = aEle[9], a7 = aEle[13];
    const a8 = aEle[2], a9 = aEle[6], a10 = aEle[10], a11 = aEle[14];
    const a12 = aEle[3], a13 = aEle[7], a14 = aEle[11], a15 = aEle[15];

    const b0 = bEle[0], b1 = bEle[4], b2 = bEle[8], b3 = bEle[12];
    const b4 = bEle[1], b5 = bEle[5], b6 = bEle[9], b7 = bEle[13];
    const b8 = bEle[2], b9 = bEle[6], b10 = bEle[10], b11 = bEle[14];
    const b12 = bEle[3], b13 = bEle[7], b14 = bEle[11], b15 = bEle[15];

    const c0r0 = a0 * b0 + a1 * b4 + a2 * b8 + a3 * b12;
    const c0r1 = a4 * b0 + a5 * b4 + a6 * b8 + a7 * b12;
    const c0r2 = a8 * b0 + a9 * b4 + a10 * b8 + a11 * b12;
    const c0r3 = a12 * b0 + a13 * b4 + a14 * b8 + a15 * b12;

    const c1r0 = a0 * b1 + a1 * b5 + a2 * b9 + a3 * b13;
    const c1r1 = a4 * b1 + a5 * b5 + a6 * b9 + a7 * b13;
    const c1r2 = a8 * b1 + a9 * b5 + a10 * b9 + a11 * b13;
    const c1r3 = a12 * b1 + a13 * b5 + a14 * b9 + a15 * b13;

    const c2r0 = a0 * b2 + a1 * b6 + a2 * b10 + a3 * b14;
    const c2r1 = a4 * b2 + a5 * b6 + a6 * b10 + a7 * b14;
    const c2r2 = a8 * b2 + a9 * b6 + a10 * b10 + a11 * b14;
    const c2r3 = a12 * b2 + a13 * b6 + a14 * b10 + a15 * b14;

    const c3r0 = a0 * b3 + a1 * b7 + a2 * b11 + a3 * b15;
    const c3r1 = a4 * b3 + a5 * b7 + a6 * b11 + a7 * b15;
    const c3r2 = a8 * b3 + a9 * b7 + a10 * b11 + a11 * b15;
    const c3r3 = a12 * b3 + a13 * b7 + a14 * b11 + a15 * b15;

    return Set16(
        out,
        c0r0, c0r1, c0r2, c0r3,
        c1r0, c1r1, c1r2, c1r3,
        c2r0, c2r1, c2r2, c2r3,
        c3r0, c3r1, c3r2, c3r3
    );
}

export function Mat33ToQuat(mat: Matrix33, out: Quaternion): Quaternion {
    const e = mat.elements;
    const m00 = e[0], m01 = e[3], m02 = e[6];
    const m10 = e[1], m11 = e[4], m12 = e[7];
    const m20 = e[2], m21 = e[5], m22 = e[8];

    const trace = m00 + m11 + m22;
    let x = 0, y = 0, z = 0, w = 0;

    if (trace > EPSILON) {
        const s = Math.sqrt(trace + 1.0) * 2;
        const invs = 1 / s;
        x = (m21 - m12) * invs;
        y = (m02 - m20) * invs;
        z = (m10 - m01) * invs;
        w = s / 4;
    } else if (m00 > m11 && m00 > m22) {
        const s = Math.sqrt(1.0 + m00 - m11 - m22) * 2;
        const invs = 1 / s;
        x = s / 4;
        y = (m01 + m10) * invs;
        z = (m20 + m02) * invs;
        w = (m21 - m12) * invs;
    } else if (m11 > m22) {
        const s = Math.sqrt(1.0 + m11 - m00 - m22) * 2;
        const invs = 1 / s;
        x = (m01 + m10) * invs;
        y = s / 4;
        z = (m12 + m21) * invs;
        w = (m02 - m20) * invs;
    } else {
        const s = Math.sqrt(1.0 + m22 - m00 - m11) * 2;
        const invs = 1 / s;
        x = (m20 + m02) * invs;
        y = (m12 + m21) * invs;
        z = s / 4;
        w = (m10 - m01) * invs;
    }

    let lenSq = x * x + y * y + z * z + w * w;
    if (Math.abs(lenSq - 1) > EPSILON) {
        const invLen = 1 / Math.sqrt(lenSq);
        x *= invLen;
        y *= invLen;
        z *= invLen;
        w *= invLen;
    }
    Set4(out, x, y, z, w);
    return out;
}


export function MakePerspective(fov: number, aspect: number, near: number, far: number, out: Matrix44): Matrix44 {
    const f = 1 / Math.tan(fov / 2);
    const rangeInv = 1 / (far - near);

    return Set16(
        out,
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, -far * rangeInv, -1,
        0, 0, -(far * near) * rangeInv, 0
    );
}

export function MakeOrtho(left: number, right: number, bottom: number, top: number, near: number, far: number, out: Matrix44): Matrix44 {
    const tx = -(right + left) / (right - left);
    const ty = -(top + bottom) / (top - bottom);
    const tz = -near / (far - near);

    return Set16(
        out,
        2 / (right - left), 0, 0, 0,
        0, 2 / (top - bottom), 0, 0,
        0, 0, -1 / (far - near), 0,
        tx, ty, tz, 1
    );
}

export function Normalize<T extends AbstractAlgebraPrimitive>(a: T, out: T): number {
    const lsq = LengthSq(a);
    if (lsq < EPSILON) {
        Zero(out);
        return 0;
    }
    const invLen = 1 / Math.sqrt(lsq);
    MultiplyScalar(a, invLen, out);
    return invLen;
}

export function Normalized<T extends AbstractAlgebraPrimitive>(a: T, out?: T): T {
    let ot = out ?? a;
    Normalize(a, ot);
    return ot;
}

export function ProjectVecOnVec(v: Vector3, target: Vector3, out: Vector3): Vector3 {
    const dot = Dot(v, target);
    return MultiplyScalar(target, dot, out);
}

export function ProjectVecOnPlane(v: Vector3, planeNormal: Vector3, out: Vector3): Vector3 {
    const temp = _tv2;
    ProjectVecOnVec(v, planeNormal, temp);
    return Sub(v, temp, out);
}

export function QuatToMat33(q: Quaternion, out: Matrix33): Matrix33 {
    const x = q.x, y = q.y, z = q.z, w = q.w;
    const xx = x * x, yy = y * y, zz = z * z;
    const xy = x * y, xz = x * z, yz = y * z;
    const xw = x * w, yw = y * w, zw = z * w;

    return Set9(
        out,
        1 - 2 * (yy + zz), 2 * (xy + zw), 2 * (xz - yw),
        2 * (xy - zw), 1 - 2 * (xx + zz), 2 * (yz + xw),
        2 * (xz + yw), 2 * (yz - xw), 1 - 2 * (xx + yy)
    );
}

export function Reflect(v: Vector3, normal: Vector3, out: Vector3): Vector3 {
    const dot = Dot(v, normal);
    const temp = _tv3;
    MultiplyScalar(normal, 2 * dot, temp);
    return Sub(v, temp, out);
}

export function RotateVecByQuat(v: Vector3, q: Quaternion, out: Vector3): Vector3 {
    const velements = v.elements, qelements = q.elements, outelements = out.elements;
    const qx = qelements[0], qy = qelements[1], qz = qelements[2], qw = qelements[3];
    const vx = velements[0], vy = velements[1], vz = velements[2];

    const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
    const xx = qx * x2, yy = qy * y2, zz = qz * z2;
    const xy = qx * y2, xz = qx * z2, yz = qy * z2;
    const wx = qw * x2, wy = qw * y2, wz = qw * z2;

    outelements[0] = vx * (1 - yy - zz) + vy * (xy - wz) + vz * (xz + wy);
    outelements[1] = vx * (xy + wz) + vy * (1 - xx - zz) + vz * (yz - wx);
    outelements[2] = vx * (xz - wy) + vy * (yz + wx) + vz * (1 - xx - yy);

    return out;
}

export function Sub<T extends AbstractAlgebraPrimitive>(a: T, b: T, out: T): T {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] - belements[i];
    }
    return out;
}

export function Set2(out: Vector2, v0: number, v1: number): Vector2 {
    out.elements[0] = v0;
    out.elements[1] = v1;
    return out;
}
export function Set3<T extends Element3>(out: T, v0: number, v1: number, v2: number): T {
    out.elements[0] = v0;
    out.elements[1] = v1;
    out.elements[2] = v2;
    return out;
}
export function Set4<T extends Element4>(out: T, v0: number, v1: number, v2: number, v3: number): T {
    out.elements[0] = v0;
    out.elements[1] = v1;
    out.elements[2] = v2;
    out.elements[3] = v3;
    return out;
}

export function Set6<T extends Element6>(out: T, v0: number, v1: number, v2: number, v3: number, v4: number, v5: number): T {
    out.elements[0] = v0;
    out.elements[1] = v1;
    out.elements[2] = v2;
    out.elements[3] = v3;
    out.elements[4] = v4;
    out.elements[5] = v5;
    return out;
}

export function Set9(out: Matrix33, c0r0: number, c0r1: number, c0r2: number, c1r0: number, c1r1: number, c1r2: number, c2r0: number, c2r1: number, c2r2: number): Matrix33 {
    const elements = out.elements;
    elements[0] = c0r0; elements[1] = c0r1; elements[2] = c0r2;
    elements[3] = c1r0; elements[4] = c1r1; elements[5] = c1r2;
    elements[6] = c2r0; elements[7] = c2r1; elements[8] = c2r2;
    return out;
}

export function Set16(out: Matrix44, c0r0: number, c0r1: number, c0r2: number, c0r3: number, c1r0: number, c1r1: number, c1r2: number, c1r3: number, c2r0: number, c2r1: number, c2r2: number, c2r3: number, c3r0: number, c3r1: number, c3r2: number, c3r3: number): Matrix44 {
    const elements = out.elements;
    elements[0] = c0r0; elements[1] = c0r1; elements[2] = c0r2; elements[3] = c0r3;
    elements[4] = c1r0; elements[5] = c1r1; elements[6] = c1r2; elements[7] = c1r3;
    elements[8] = c2r0; elements[9] = c2r1; elements[10] = c2r2; elements[11] = c2r3;
    elements[12] = c3r0; elements[13] = c3r1; elements[14] = c3r2; elements[15] = c3r3;
    return out;
}

export function SlerpQuat(q1: Quaternion, q2: Quaternion, t: number, out: Quaternion): Quaternion {
    let dot = Dot(q1, q2);
    const q2copy = _tq0;
    Copy(q2, q2copy);

    if (dot < 0) {
        MultiplyScalar(q2copy, -1, q2copy);
        dot = -dot;
    }

    if (dot > 0.9995) {
        Lerp(q1, q2copy, t, out);
        Normalize(out, out);
        return out;
    }

    const thetaHalf = Math.acos(dot);
    const sinThetaHalf = Math.sin(thetaHalf);
    const weight1 = Math.sin((1 - t) * thetaHalf) / sinThetaHalf;
    const weight2 = Math.sin(t * thetaHalf) / sinThetaHalf;

    const q1elements = q1.elements;

    const x = q1elements[0] * weight1 + q2copy.x * weight2;
    const y = q1elements[1] * weight1 + q2copy.y * weight2;
    const z = q1elements[2] * weight1 + q2copy.z * weight2;
    const w = q1elements[3] * weight1 + q2copy.w * weight2;
    Set4(out, x, y, z, w);
    return out;
}

export function ScalingToMat44(v: Vector3, out: Matrix44): Matrix44 {
    const velements = v.elements;
    const sx = velements[0], sy = velements[1], sz = velements[2];

    return Set16(
        out,
        sx, 0, 0, 0,
        0, sy, 0, 0,
        0, 0, sz, 0,
        0, 0, 0, 1
    );
}

export function TransposeMat33(target: Matrix33, out: Matrix33): Matrix33 {
    const e = target.elements;
    const e0 = e[0], e1 = e[1], e2 = e[2];
    const e3 = e[3], e4 = e[4], e5 = e[5];
    const e6 = e[6], e7 = e[7], e8 = e[8];
    return Set9(
        out,
        e0, e3, e6,
        e1, e4, e7,
        e2, e5, e8
    );
}

export function TransformVecByMat33(v: Vector3, m: Matrix33, out: Vector3): Vector3 {
    const x = v.x, y = v.y, z = v.z;
    const e = m.elements;

    out.elements[0] = x * e[0] + y * e[3] + z * e[6];
    out.elements[1] = x * e[1] + y * e[4] + z * e[7];
    out.elements[2] = x * e[2] + y * e[5] + z * e[8];
    return out;
}

export function TransformSphereByMat44(sphere: Sphere, mat44: Matrix44, out: Sphere): number {
    const se = sphere.elements;
    const me = mat44.elements;

    const x = se[0];
    const y = se[1];
    const z = se[2];

    const wx = x * me[0] + y * me[4] + z * me[8] + me[12];
    const wy = x * me[1] + y * me[5] + z * me[9] + me[13];
    const wz = x * me[2] + y * me[6] + z * me[10] + me[14];

    const sx = Math.hypot(me[0], me[1], me[2]);
    const sy = Math.hypot(me[4], me[5], me[6]);
    const sz = Math.hypot(me[8], me[9], me[10]);
    const maxScale = Math.max(sx, sy, sz);

    out.elements[0] = wx;
    out.elements[1] = wy;
    out.elements[2] = wz;
    out.elements[3] = se[3] * maxScale;

    return maxScale;
}

export function TransformVecByMat44(v: Vector3, m: Matrix44, out: Vector3): Vector3 {
    const x = v.x, y = v.y, z = v.z;
    const e = m.elements;

    const w = x * e[3] + y * e[7] + z * e[11] + e[15];
    const invW = w === 0 ? 1 : 1 / w;

    out.elements[0] = (x * e[0] + y * e[4] + z * e[8] + e[12]) * invW;
    out.elements[1] = (x * e[1] + y * e[5] + z * e[9] + e[13]) * invW;
    out.elements[2] = (x * e[2] + y * e[6] + z * e[10] + e[14]) * invW;
    return out;
}

export function TranslationToMat44(v: Vector3, out: Matrix44): Matrix44 {
    const velements = v.elements;
    const tx = velements[0], ty = velements[1], tz = velements[2];

    return Set16(
        out,
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        tx, ty, tz, 1
    );
}

export function TransposeMat44(target: Matrix44, out?: Matrix44): Matrix44 {
    const e = target.elements;
    const e0 = e[0], e1 = e[1], e2 = e[2], e3 = e[3];
    const e4 = e[4], e5 = e[5], e6 = e[6], e7 = e[7];
    const e8 = e[8], e9 = e[9], e10 = e[10], e11 = e[11];
    const e12 = e[12], e13 = e[13], e14 = e[14], e15 = e[15];
    const ot = out ?? target;
    return Set16(
        ot,
        e0, e4, e8, e12,
        e1, e5, e9, e13,
        e2, e6, e10, e14,
        e3, e7, e11, e15
    );
}

export function UnitVecToQuat(from: Vector3, to: Vector3, out: Quaternion): Quaternion {
    const dot = Math.min(Math.max(Dot(from, to), -1), 1);

    if (dot > 1 - EPSILON) {
        Set4(out, 0, 0, 0, 1);
        return out;
    }

    if (dot < -1 + EPSILON) {
        let axis = _tv0;
        if (Math.abs(from.x) < Math.abs(from.y) && Math.abs(from.x) < Math.abs(from.z)) {
            Set3(axis, 1, 0, 0);
        } else if (Math.abs(from.y) < Math.abs(from.z)) {
            Set3(axis, 0, 1, 0);
        } else {
            Set3(axis, 0, 0, 1);
        }
        Cross(from, axis, axis);
        Normalize(axis, axis);

        return AxisAngleToQuat(axis, Math.PI, out);
    }

    const axis = _tv1;
    Cross(from, to, axis);
    Normalize(axis, axis);
    const angle = Math.acos(dot);

    return AxisAngleToQuat(axis, angle, out);
}

export function YawPitchRollToQuat(pitch: number, yaw: number, roll: number, out: Quaternion): Quaternion {
    const halfYaw = yaw * 0.5;
    const halfPitch = pitch * 0.5;
    const halfRoll = roll * 0.5;

    const cy = Math.cos(halfYaw);
    const sy = Math.sin(halfYaw);
    const cp = Math.cos(halfPitch);
    const sp = Math.sin(halfPitch);
    const cr = Math.cos(halfRoll);
    const sr = Math.sin(halfRoll);

    const x = sp * cy * cr + cp * sy * sr;
    const y = cp * sy * cr - sp * cy * sr;
    const z = cp * cy * sr - sp * sy * cr;
    const w = cp * cy * cr + sp * sy * sr;
    Set4(out, x, y, z, w);
    return out;
}

export function YawPitchRollToMat33(yaw: number, pitch: number, roll: number, out: Matrix33): Matrix33 {
    const rotation = _tq0;
    YawPitchRollToQuat(pitch, yaw, roll, rotation);
    return QuatToMat33(rotation, out);
}

export function Zero<T extends AbstractAlgebraPrimitive>(out: T): T {
    out.elements.fill(0);
    return out;
}
