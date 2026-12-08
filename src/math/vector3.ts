import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector2 } from "./vector2";

/**
 * 三维向量（x, y, z）。
 *
 * @remarks
 * 分量以 `Float32Array(3)` 存储，是引擎中使用最频繁的数学类型；
 * 与 `Algebra` 中的函数配合做原地运算。
 * @group 数学
 */
class Vector3 extends Vector2 {

    /**
     * @param x X 分量，默认 0
     * @param y Y 分量，默认 0
     * @param z Z 分量，默认 0
     */
    constructor(x?: number, y?: number, z?: number) {
        super(x, y);
        this.elements[2] = z ?? 0;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.VECTOR3;
    }

    protected init(): Float32Array {
        return new Float32Array(3).fill(0);
    }

    /** Z 分量 */
    public get z(): number {
        return this.elements[2];
    }
    public set z(z: number) {
        this.elements[2] = z;
    }

}

export { Vector3 };