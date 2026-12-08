import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector3 } from "./vector3";

/**
 * 四元数（x, y, z, w），用于表示三维旋转。
 *
 * @remarks
 * 采用 `(x, y, z, w)` 存储，`w` 为标量部分；默认值为单位四元数 `(0, 0, 0, 1)`。
 * 旋转相关运算（插值、矩阵互转、向量旋转等）见 `Algebra` 的 `QuatToMat33`、
 * `SlerpQuat`、`RotateVecByQuat` 等函数。
 * @group 数学
 */
class Quaternion extends Vector3 {

    /**
     * @param x X 分量，默认 0
     * @param y Y 分量，默认 0
     * @param z Z 分量，默认 0
     * @param w 标量（实部）分量，默认 1（单位四元数）
     */
    constructor(x?: number, y?: number, z?: number, w?: number) {
        super(x, y, z);
        this.elements[3] = w ?? 1;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.QUATERNION;
    }

    protected init(): Float32Array {
        return new Float32Array([0, 0, 0, 1]);
    }

    /** 标量（实部）分量 */
    public get w(): number {
        return this.elements[3];
    }
    public set w(w: number) {
        this.elements[3] = w;
    }

}

export { Quaternion };