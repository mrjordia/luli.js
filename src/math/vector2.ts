import { ALGEBRA_PRIMITIVE_TYPE } from '../constant';
import { AbstractAlgebraPrimitive } from './abstract-algebra-primitive';

/**
 * 二维向量（x, y）。
 *
 * @remarks
 * 分量以 `Float32Array(2)` 存储；与 `Algebra` 中的函数配合做原地运算。
 * @group 数学
 */
class Vector2 extends AbstractAlgebraPrimitive {

    /**
     * @param x X 分量，默认 0
     * @param y Y 分量，默认 0
     */
    constructor(x?: number, y?: number) {
        super();
        this.elements[0] = x ?? 0;
        this.elements[1] = y ?? 0;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.VECTOR2;
    }

    protected init(): Float32Array {
        return new Float32Array(2).fill(0);
    }

    /** X 分量 */
    public get x(): number {
        return this.elements[0];
    }
    public set x(x: number) {
        this.elements[0] = x;
    }
    /** Y 分量 */
    public get y(): number {
        return this.elements[1];
    }
    public set y(y: number) {
        this.elements[1] = y;
    }

}

export { Vector2 };