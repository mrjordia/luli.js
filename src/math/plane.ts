import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";
import * as Algebra from "./algebra";
import { Vector3 } from "./vector3";

export class Plane extends AbstractAlgebraPrimitive {

    constructor(normalX?: number, normalY?: number, normalZ?: number, d?: number) {
        super();
        this.elements[0] = normalX ?? 0;
        this.elements[1] = normalY ?? 1;
        this.elements[2] = normalZ ?? 0;
        this.elements[3] = d ?? 0;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.PLANE;
    }

    protected init(): Float32Array {
        return new Float32Array(4).fill(0);
    }

    public getNormal(out: Vector3): Vector3 {
        return Algebra.Set3(out, this.elements[0], this.elements[1], this.elements[2]);
    }

    public setNormal(normalX: number, normalY: number, normalZ: number): Plane {
        this.elements[0] = normalX;
        this.elements[1] = normalY;
        this.elements[2] = normalZ;
        return this;
    }

    public get d(): number {
        return this.elements[3];
    }

    public set d(v: number) {
        this.elements[3] = v;
    }

}