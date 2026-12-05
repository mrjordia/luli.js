import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector3 } from "./vector3";

class Quaternion extends Vector3 {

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

    public get w(): number {
        return this.elements[3];
    }
    public set w(w: number) {
        this.elements[3] = w;
    }

}

export { Quaternion };