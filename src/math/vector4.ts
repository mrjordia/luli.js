import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector3 } from "./vector3";

export class Vector4 extends Vector3 {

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

    public get w(): number {
        return this.elements[3];
    }
    public set w(w: number) {
        this.elements[3] = w;
    }
}