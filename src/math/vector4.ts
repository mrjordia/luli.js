import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector3 } from "./vector3";

/**
 * 四维向量（x, y, z, w）。
 *
 * @remarks
 * 分量以 `Float32Array(4)` 存储，常用于齐次坐标或与 `Color4` 等结构互转。
 * @group 数学
 */
export class Vector4 extends Vector3 {

    /**
     * @param x X 分量，默认 0
     * @param y Y 分量，默认 0
     * @param z Z 分量，默认 0
     * @param w W 分量，默认 0
     */
    constructor(x?: number, y?: number, z?: number, w?: number) {
        super(x, y, z);
        this.elements[3] = w ?? 0;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.VECTOR4;
    }

    protected init(): Float32Array {
        return new Float32Array(4).fill(0);
    }

    /** W 分量 */
    public get w(): number {
        return this.elements[3];
    }
    public set w(w: number) {
        this.elements[3] = w;
    }
}