import { ALGEBRA_PRIMITIVE_TYPE } from '../constant';
import { AbstractAlgebraPrimitive } from './abstract-algebra-primitive';

/**
 * 3×3 矩阵（列主序存储）。
 *
 * @remarks
 * `elements` 按列主序排列：`[m00, m10, m20, m01, m11, m21, m02, m12, m22]`，
 * 可直接作为 WGSL `mat3x3<f32>` 上传。默认值为单位矩阵。
 * 与 `Algebra` 中的矩阵函数（求逆、转置、乘法、与四元数互转等）配合使用。
 * @group 数学
 */
class Matrix33 extends AbstractAlgebraPrimitive {

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.MATRIX33;
    }

    protected init(): Float32Array {
        return new Float32Array([
            1, 0, 0,
            0, 1, 0,
            0, 0, 1
        ]);
    }

}

export { Matrix33 };