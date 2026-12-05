import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector3 } from "./vector3";

export class Sphere extends Vector3 {

    constructor(x?: number, y?: number, z?: number, radius?: number) {
        super(x, y, z);
        this.elements[3] = radius ?? 0.5;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.SPHERE;
    }

    protected init(): Float32Array {
        return new Float32Array(4).fill(0);
    }

    public get radius(): number {
        return this.elements[3];
    }
    public set radius(radius: number) {
        this.elements[3] = radius;
    }

    public getCenter(out: Vector3): Vector3 {
        return out.set(this.x, this.y, this.z);
    }

    public setCenter(x: number, y: number, z: number): this {
        this.x = x;
        this.y = y;
        this.z = z;
        return this;
    }
}