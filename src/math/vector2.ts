import { ALGEBRA_PRIMITIVE_TYPE } from '../constant';
import { AbstractAlgebraPrimitive } from './abstract-algebra-primitive';

class Vector2 extends AbstractAlgebraPrimitive {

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

    public get x(): number {
        return this.elements[0];
    }
    public set x(x: number) {
        this.elements[0] = x;
    }
    public get y(): number {
        return this.elements[1];
    }
    public set y(y: number) {
        this.elements[1] = y;
    }

}

export { Vector2 };