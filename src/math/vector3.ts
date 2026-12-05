import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector2 } from "./vector2";

class Vector3 extends Vector2 {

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

    public get z(): number {
        return this.elements[2];
    }
    public set z(z: number) {
        this.elements[2] = z;
    }

}

export { Vector3 };