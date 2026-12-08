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

/** 数值比较与判零容差（`1e-9`）。 */
export const EPSILON = 1E-9;
/** 角度转弧度系数（`π / 180`）。 */
export const D2R = Math.PI / 180;
/** 弧度转角度系数（`180 / π`）。 */
export const R2D = 180 / Math.PI;

/** 六分量图元（仅 {@link Aabb}）。 */
export type Element6 = Aabb;
/** 四分量图元（{@link Vector4} / {@link Color4} / {@link Quaternion} / {@link Sphere} / {@link Plane}）。 */
export type Element4 = Vector4 | Color4 | Quaternion | Sphere | Plane;
/** 三分量图元（{@link Vector3} / {@link Color3}）。 */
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

/**
 * 逐分量相加：`out = a + b`。
 * @param a 图元 a
 * @param b 图元 b
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Add<T extends AbstractAlgebraPrimitive>(a: T, b: T, out: T): T {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] + belements[i];
    }
    return out;
}

/**
 * 计算两个方向向量的夹角（弧度，范围 `[0, π]`）。
 * @param v 向量 a
 * @param target 向量 b
 * @returns 归一化后两向量的夹角（弧度）
 * @group 数学
 */
export function AngleTo(v: Vector3, target: Vector3): number {
    const temp1 = _tv4;
    const temp2 = _tv5;
    Normalize(v, temp1);
    Normalize(target, temp2);
    const dot = Dot(temp1, temp2);
    return Math.acos(Math.min(Math.max(dot, -1), 1));
}

/**
 * 轴角转四元数。
 * @param normalizedAxis 旋转轴（必须已归一化）
 * @param angle 旋转角（弧度）
 * @param out 输出四元数
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 轴角转 3×3 旋转矩阵。
 * @param axis 旋转轴（应归一化）
 * @param angle 旋转角（弧度）
 * @param out 输出矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 组合「3×3 线性变换 + 平移」为 4×4 矩阵。
 * @param mat33 3×3 线性部分（旋转/缩放）
 * @param translation 平移向量
 * @param out 输出 4×4 矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 由「缩放 + 旋转四元数 + 平移」组合标准 TRS 4×4 变换矩阵。
 * @param scale 缩放
 * @param rotation 旋转四元数
 * @param translation 平移
 * @param out 输出 4×4 矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 拷贝图元数值：`out = a`。
 * @param a 源图元
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Copy<T extends AbstractAlgebraPrimitive>(a: T, out: T): T {
    out.elements.set(a.elements);
    return out;
}

/**
 * 三维向量叉积：`out = a × b`。
 * @param a 向量 a
 * @param b 向量 b
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Cross(a: Vector3, b: Vector3, out: Vector3): Vector3 {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    const ax = aelements[0], ay = aelements[1], az = aelements[2];
    const bx = belements[0], by = belements[1], bz = belements[2];
    outelements[0] = ay * bz - az * by;
    outelements[1] = az * bx - ax * bz;
    outelements[2] = ax * by - ay * bx;
    return out;
}

/**
 * 四元数共轭（虚部取反、实部不变）。
 * @param target 源四元数
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Conjugate(target: Quaternion, out: Quaternion): Quaternion {
    const targetElements = target.elements, outelements = out.elements;
    outelements[3] = targetElements[3];
    outelements[0] = -targetElements[0];
    outelements[1] = -targetElements[1];
    outelements[2] = -targetElements[2];
    return out;
}

/**
 * 分解 4×4 变换矩阵为「缩放 / 旋转 / 平移」。
 * @param mat44 源矩阵
 * @param outScale 输出缩放
 * @param outRotation 输出旋转四元数
 * @param outTranslation 输出平移
 * @group 数学
 */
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

/**
 * 标量除法：`out = a / b`（`|b|` 接近 0 时输出零向量）。
 * @param a 被除数图元
 * @param b 标量
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function DivideScalar<T extends AbstractAlgebraPrimitive>(a: T, b: number, out: T): T {
    return Math.abs(b) < EPSILON ? Zero(out) : MultiplyScalar(a, 1 / b, out);
}

/**
 * 两个图元间的欧氏距离平方（避免开方，适合做大小比较）。
 * @param a 图元 a
 * @param b 图元 b
 * @returns 距离平方
 * @group 数学
 */
export function DistanceSq<T extends AbstractAlgebraPrimitive>(a: T, b: T): number {
    const aelements = a.elements, belements = b.elements;
    let sum = 0;
    for (let i = 0; i < aelements.length; i++) {
        const delta = aelements[i] - belements[i];
        sum += delta * delta;
    }
    return sum;
}

/**
 * 两个图元间的欧氏距离。
 * @param a 图元 a
 * @param b 图元 b
 * @returns 距离
 * @group 数学
 */
export function Distance<T extends AbstractAlgebraPrimitive>(a: T, b: T): number {
    const lsq = DistanceSq(a, b);
    return lsq < EPSILON ? 0 : Math.sqrt(lsq);
}

/**
 * 逐分量点积（对向量即标准点积）。
 * @param a 图元 a
 * @param b 图元 b
 * @returns 点积结果
 * @group 数学
 */
export function Dot<T extends AbstractAlgebraPrimitive>(a: T, b: T): number {
    const aelements = a.elements, belements = b.elements;
    let sum = 0;
    for (let i = 0; i < aelements.length; i++) {
        sum += aelements[i] * belements[i];
    }
    return sum;
}

/**
 * 判断两个图元是否近似相等（各分量差均在 {@link EPSILON} 容差内）。
 * @param a 图元 a
 * @param b 图元 b
 * @returns 近似相等返回 `true`
 * @group 数学
 */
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

/**
 * 从 4×4 矩阵提取左上角 3×3 线性部分。
 * @param mat44 源 4×4 矩阵
 * @param out 输出 3×3 矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function ExtractMat33(mat44: Matrix44, out: Matrix33): Matrix33 {
    const m = mat44.elements;

    return Set9(
        out,
        m[0], m[1], m[2],
        m[4], m[5], m[6],
        m[8], m[9], m[10]
    );
}

/**
 * 由 View-Projection 矩阵构建视锥的 6 个裁剪面。
 *
 * @remarks
 * 采用 Gribb-Hartmann 提取法：由 MVP 的行/列线性组合得到 6 个（已归一化的）平面。
 * @param frustum 输出视锥
 * @param viewProj View-Projection 矩阵
 * @group 数学
 */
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

/**
 * 将四元数设为单位四元数 `(0, 0, 0, 1)`。
 * @param target 目标四元数
 * @returns 写入结果后的 `target`
 * @group 数学
 */
export function IdentityQuat(target: Quaternion): Quaternion {
    Set4(target, 0, 0, 0, 1);
    return target;
}

/**
 * 将 4×4 矩阵设为单位矩阵。
 * @param target 目标矩阵
 * @returns 写入结果后的 `target`
 * @group 数学
 */
export function IdentityMat44(target: Matrix44): Matrix44 {
    Set16(target, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    return target;
}

/**
 * 四元数求逆（共轭除以模长平方）。
 * @param target 源四元数
 * @param out 输出逆四元数
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function InverseQuat(target: Quaternion, out: Quaternion): Quaternion {
    const lenSq = LengthSq(target);
    if (lenSq < EPSILON) return IdentityQuat(out);
    Conjugate(target, out);
    return DivideScalar(out, lenSq, out);
}

/**
 * 3×3 矩阵求逆（行列式接近 0 时返回单位阵并打印错误）。
 * @param target 源矩阵
 * @param out 输出逆矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 仿射 4×4 矩阵求逆（假定由「旋转/缩放 + 平移」构成、最后一行无透视项）。
 *
 * @remarks
 * 比通用 {@link InvertMat44} 更快，但仅对仿射矩阵正确。
 * @param target 源仿射矩阵
 * @param out 输出逆矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 通用 4×4 矩阵求逆（行列式接近 0 时返回单位阵并打印错误）。
 * @param target 源矩阵
 * @param out 输出逆矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 逐分量线性插值：`out = a + (b - a) * t`。
 * @param a 起点图元
 * @param b 终点图元
 * @param t 插值系数（通常 `[0, 1]`）
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Lerp<T extends AbstractAlgebraPrimitive>(a: T, b: T, t: number, out: T): T {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] + (belements[i] - aelements[i]) * t;
    }
    return out;
}

/**
 * 图元的长度平方（各分量平方和，避免开方）。
 * @param a 图元
 * @returns 长度平方
 * @group 数学
 */
export function LengthSq<T extends AbstractAlgebraPrimitive>(a: T): number {
    const aelements = a.elements;
    let sum = 0;
    for (let i = 0; i < aelements.length; i++) {
        sum += aelements[i] * aelements[i];
    }
    return sum;
}

/**
 * 图元的长度（各分量平方和开方）。
 * @param a 图元
 * @returns 长度
 * @group 数学
 */
export function Length<T extends AbstractAlgebraPrimitive>(a: T): number {
    const lsq = LengthSq(a);
    return lsq < EPSILON ? 0 : Math.sqrt(lsq);
}

/**
 * 构建视图矩阵（相机位于 `eye`，看向 `target`，`up` 为上方向）。
 * @param eye 相机位置
 * @param target 注视点
 * @param up 上方向（应归一化）
 * @param out 输出视图矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 图元与标量相乘：`out = a * b`。
 * @param a 源图元
 * @param b 标量
 * @param out 输出；省略时原地写回 `a`
 * @returns 写入结果后的输出图元（省略 `out` 时为 `a`）
 * @group 数学
 */
export function MultiplyScalar<T extends AbstractAlgebraPrimitive>(a: T, b: number, out?: T): T {
    const ot = out ?? a;
    const aelements = a.elements, outelements = ot.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] * b;
    }
    return ot;
}

/**
 * 四元数乘法（组合两次旋转，`out = a * b`）。
 * @param a 四元数 a
 * @param b 四元数 b
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 3×3 矩阵乘法：`out = a * b`。
 * @param a 矩阵 a
 * @param b 矩阵 b
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 4×4 矩阵乘法：`out = a * b`。
 * @param a 矩阵 a
 * @param b 矩阵 b
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 3×3 旋转矩阵转四元数（内部会归一化结果）。
 * @param mat 源 3×3 旋转矩阵
 * @param out 输出四元数
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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


/**
 * 构建透视投影矩阵（列主序）。
 * @param fov 垂直视场角（弧度）
 * @param aspect 宽高比（宽 / 高）
 * @param near 近裁剪面距离
 * @param far 远裁剪面距离
 * @param out 输出投影矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 构建正交投影矩阵（列主序）。
 * @param left 左边界
 * @param right 右边界
 * @param bottom 下边界
 * @param top 上边界
 * @param near 近裁剪面距离
 * @param far 远裁剪面距离
 * @param out 输出投影矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 归一化图元：将 `a` 归一化写入 `out`。
 * @param a 源图元
 * @param out 输出（归一化结果）
 * @returns 原长度的倒数（可用于复用缩放因子）；零向量时返回 0 并把 `out` 置零
 * @group 数学
 */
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

/**
 * 归一化图元并返回结果。
 * @param a 源图元
 * @param out 输出；省略时原地写回 `a`
 * @returns 归一化后的图元（省略 `out` 时为 `a`）
 * @group 数学
 */
export function Normalized<T extends AbstractAlgebraPrimitive>(a: T, out?: T): T {
    let ot = out ?? a;
    Normalize(a, ot);
    return ot;
}

/**
 * 向量 `v` 在 `target` 方向上的投影分量（`target` 应归一化）。
 * @param v 源向量
 * @param target 目标方向（应归一化）
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function ProjectVecOnVec(v: Vector3, target: Vector3, out: Vector3): Vector3 {
    const dot = Dot(v, target);
    return MultiplyScalar(target, dot, out);
}

/**
 * 向量 `v` 在平面上的投影（`planeNormal` 应归一化）。
 * @param v 源向量
 * @param planeNormal 平面法线（应归一化）
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function ProjectVecOnPlane(v: Vector3, planeNormal: Vector3, out: Vector3): Vector3 {
    const temp = _tv2;
    ProjectVecOnVec(v, planeNormal, temp);
    return Sub(v, temp, out);
}

/**
 * 四元数转 3×3 旋转矩阵。
 * @param q 源四元数（应为单位四元数）
 * @param out 输出 3×3 矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 求 `v` 关于法线的反射向量（`normal` 应归一化）：`out = v - 2 * dot(v, n) * n`。
 * @param v 入射向量
 * @param normal 反射面法线（应归一化）
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Reflect(v: Vector3, normal: Vector3, out: Vector3): Vector3 {
    const dot = Dot(v, normal);
    const temp = _tv3;
    MultiplyScalar(normal, 2 * dot, temp);
    return Sub(v, temp, out);
}

/**
 * 用四元数旋转三维向量。
 * @param v 源向量
 * @param q 旋转四元数（应为单位四元数）
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 逐分量相减：`out = a - b`。
 * @param a 图元 a
 * @param b 图元 b
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Sub<T extends AbstractAlgebraPrimitive>(a: T, b: T, out: T): T {
    const aelements = a.elements, belements = b.elements, outelements = out.elements;
    for (let i = 0; i < aelements.length; i++) {
        outelements[i] = aelements[i] - belements[i];
    }
    return out;
}

/**
 * 一次性设置 Vector2 的两个分量。
 * @param out 目标向量
 * @param v0 X 分量
 * @param v1 Y 分量
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Set2(out: Vector2, v0: number, v1: number): Vector2 {
    out.elements[0] = v0;
    out.elements[1] = v1;
    return out;
}
/**
 * 一次性设置三分量图元（Vector3 / Color3 等）。
 * @param out 目标图元
 * @param v0 第 0 分量
 * @param v1 第 1 分量
 * @param v2 第 2 分量
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Set3<T extends Element3>(out: T, v0: number, v1: number, v2: number): T {
    out.elements[0] = v0;
    out.elements[1] = v1;
    out.elements[2] = v2;
    return out;
}
/**
 * 一次性设置四分量图元（Vector4 / Color4 / Quaternion / Sphere / Plane 等）。
 * @param out 目标图元
 * @param v0 第 0 分量
 * @param v1 第 1 分量
 * @param v2 第 2 分量
 * @param v3 第 3 分量
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Set4<T extends Element4>(out: T, v0: number, v1: number, v2: number, v3: number): T {
    out.elements[0] = v0;
    out.elements[1] = v1;
    out.elements[2] = v2;
    out.elements[3] = v3;
    return out;
}

/**
 * 一次性设置六分量图元（{@link Aabb}）：`min(xyz)` + `max(xyz)`。
 * @param out 目标 AABB
 * @param v0 最小 X
 * @param v1 最小 Y
 * @param v2 最小 Z
 * @param v3 最大 X
 * @param v4 最大 Y
 * @param v5 最大 Z
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Set6<T extends Element6>(out: T, v0: number, v1: number, v2: number, v3: number, v4: number, v5: number): T {
    out.elements[0] = v0;
    out.elements[1] = v1;
    out.elements[2] = v2;
    out.elements[3] = v3;
    out.elements[4] = v4;
    out.elements[5] = v5;
    return out;
}

/**
 * 一次性设置 3×3 矩阵的 9 个分量（参数按列主序：`c{列}r{行}`）。
 * @param out 目标矩阵
 * @param c0r0 第 0 列第 0 行
 * @param c0r1 第 0 列第 1 行
 * @param c0r2 第 0 列第 2 行
 * @param c1r0 第 1 列第 0 行
 * @param c1r1 第 1 列第 1 行
 * @param c1r2 第 1 列第 2 行
 * @param c2r0 第 2 列第 0 行
 * @param c2r1 第 2 列第 1 行
 * @param c2r2 第 2 列第 2 行
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Set9(out: Matrix33, c0r0: number, c0r1: number, c0r2: number, c1r0: number, c1r1: number, c1r2: number, c2r0: number, c2r1: number, c2r2: number): Matrix33 {
    const elements = out.elements;
    elements[0] = c0r0; elements[1] = c0r1; elements[2] = c0r2;
    elements[3] = c1r0; elements[4] = c1r1; elements[5] = c1r2;
    elements[6] = c2r0; elements[7] = c2r1; elements[8] = c2r2;
    return out;
}

/**
 * 一次性设置 4×4 矩阵的 16 个分量（参数按列主序：`c{列}r{行}`，即 `c0r0..c0r3, c1r0..c3r3`）。
 * @param out 目标矩阵
 * @param c0r0 第 0 列第 0 行
 * @param c0r1 第 0 列第 1 行
 * @param c0r2 第 0 列第 2 行
 * @param c0r3 第 0 列第 3 行
 * @param c1r0 第 1 列第 0 行
 * @param c1r1 第 1 列第 1 行
 * @param c1r2 第 1 列第 2 行
 * @param c1r3 第 1 列第 3 行
 * @param c2r0 第 2 列第 0 行
 * @param c2r1 第 2 列第 1 行
 * @param c2r2 第 2 列第 2 行
 * @param c2r3 第 2 列第 3 行
 * @param c3r0 第 3 列第 0 行
 * @param c3r1 第 3 列第 1 行
 * @param c3r2 第 3 列第 2 行
 * @param c3r3 第 3 列第 3 行
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function Set16(out: Matrix44, c0r0: number, c0r1: number, c0r2: number, c0r3: number, c1r0: number, c1r1: number, c1r2: number, c1r3: number, c2r0: number, c2r1: number, c2r2: number, c2r3: number, c3r0: number, c3r1: number, c3r2: number, c3r3: number): Matrix44 {
    const elements = out.elements;
    elements[0] = c0r0; elements[1] = c0r1; elements[2] = c0r2; elements[3] = c0r3;
    elements[4] = c1r0; elements[5] = c1r1; elements[6] = c1r2; elements[7] = c1r3;
    elements[8] = c2r0; elements[9] = c2r1; elements[10] = c2r2; elements[11] = c2r3;
    elements[12] = c3r0; elements[13] = c3r1; elements[14] = c3r2; elements[15] = c3r3;
    return out;
}

/**
 * 四元数球面线性插值（Slerp）。
 *
 * @remarks
 * 自动处理两个四元数方向相反（点积为负）的情形，并在近似共线时退化为线性插值。
 * @param q1 起止四元数 a
 * @param q2 目标四元数 b
 * @param t 插值系数（通常 `[0, 1]`）
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 构建缩放矩阵（4×4）。
 * @param v 各轴缩放（x, y, z）
 * @param out 输出矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 3×3 矩阵转置。
 * @param target 源矩阵
 * @param out 输出转置矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 用 3×3 矩阵线性变换三维向量（不含平移）。
 * @param v 源向量
 * @param m 3×3 矩阵
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function TransformVecByMat33(v: Vector3, m: Matrix33, out: Vector3): Vector3 {
    const x = v.x, y = v.y, z = v.z;
    const e = m.elements;

    out.elements[0] = x * e[0] + y * e[3] + z * e[6];
    out.elements[1] = x * e[1] + y * e[4] + z * e[7];
    out.elements[2] = x * e[2] + y * e[5] + z * e[8];
    return out;
}

/**
 * 用 4×4 矩阵变换包围球（球心按点变换，半径按最大轴缩放）。
 * @param sphere 源球
 * @param mat44 变换矩阵
 * @param out 输出球
 * @returns 用于半径缩放的「最大轴缩放因子」
 * @group 数学
 */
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

/**
 * 用 4×4 矩阵变换三维点（含平移，并做透视除法 `w`）。
 * @param v 源向量/点
 * @param m 4×4 矩阵
 * @param out 输出
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 构建平移矩阵（4×4）。
 * @param v 平移向量
 * @param out 输出矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 4×4 矩阵转置。
 * @param target 源矩阵
 * @param out 输出矩阵；省略时原地写回 `target`
 * @returns 写入结果后的输出矩阵（省略 `out` 时为 `target`）
 * @group 数学
 */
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

/**
 * 由两个单位向量构造「把 `from` 旋转到 `to`」的四元数。
 *
 * @remarks
 * 自动处理平行/反平行两种退化情形（反平行时选取任一正交轴旋转 180°）。
 * @param from 起始单位向量
 * @param to 目标单位向量
 * @param out 输出四元数
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 由偏航/俯仰/横滚（欧拉角，弧度）构造四元数。
 * @param pitch 俯仰角（绕 X，弧度）
 * @param yaw 偏航角（绕 Y，弧度）
 * @param roll 横滚角（绕 Z，弧度）
 * @param out 输出四元数
 * @returns 写入结果后的 `out`
 * @group 数学
 */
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

/**
 * 由偏航/俯仰/横滚（欧拉角，弧度）构造 3×3 旋转矩阵。
 * @param yaw 偏航角（绕 Y，弧度）
 * @param pitch 俯仰角（绕 X，弧度）
 * @param roll 横滚角（绕 Z，弧度）
 * @param out 输出矩阵
 * @returns 写入结果后的 `out`
 * @group 数学
 */
export function YawPitchRollToMat33(yaw: number, pitch: number, roll: number, out: Matrix33): Matrix33 {
    const rotation = _tq0;
    YawPitchRollToQuat(pitch, yaw, roll, rotation);
    return QuatToMat33(rotation, out);
}

/**
 * 将图元所有分量置零。
 * @param out 目标图元
 * @returns 置零后的 `out`
 * @group 数学
 */
export function Zero<T extends AbstractAlgebraPrimitive>(out: T): T {
    out.elements.fill(0);
    return out;
}
