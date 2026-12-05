import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";
import { Vector3 } from './vector3';
import * as Algebra from './algebra';
import { EPSILON } from './algebra';
import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";

export class Aabb extends AbstractAlgebraPrimitive {

    constructor(minX?: number, minY?: number, minZ?: number, maxX?: number, maxY?: number, maxZ?: number) {
        super();
        this.elements[0] = minX ?? -EPSILON;
        this.elements[1] = minY ?? -EPSILON;
        this.elements[2] = minZ ?? -EPSILON;
        this.elements[3] = maxX ?? EPSILON;
        this.elements[4] = maxY ?? EPSILON;
        this.elements[5] = maxZ ?? EPSILON;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.AABB;
    }

    protected init(): Float32Array {
        return new Float32Array(6).fill(0);
    }

    public get minX(): number { return this.elements[0]; }

    public set minX(val: number) { this.elements[0] = val; }

    public get minY(): number { return this.elements[1]; }

    public set minY(val: number) { this.elements[1] = val; }

    public get minZ(): number { return this.elements[2]; }

    public set minZ(val: number) { this.elements[2] = val; }

    public get maxX(): number { return this.elements[3]; }

    public set maxX(val: number) { this.elements[3] = val; }

    public get maxY(): number { return this.elements[4]; }

    public set maxY(val: number) { this.elements[4] = val; }

    public get maxZ(): number { return this.elements[5]; }

    public set maxZ(val: number) { this.elements[5] = val; }

    public getMin(out: Vector3): Vector3 {
        Algebra.Set3(out, this.elements[0], this.elements[1], this.elements[2]);
        return out;
    }

    public setMin(x: number, y: number, z: number): Aabb {
        this.elements[0] = x;
        this.elements[1] = y;
        this.elements[2] = z;
        return this;
    }

    public getMax(out: Vector3): Vector3 {
        Algebra.Set3(out, this.elements[3], this.elements[4], this.elements[5]);
        return out;
    }

    public setMax(x: number, y: number, z: number): Aabb {
        this.elements[3] = x;
        this.elements[4] = y;
        this.elements[5] = z;
        return this;
    }
}