import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";
import { Plane } from "./plane";

export enum FrustumPlane {
    LEFT = 0,
    RIGHT = 1,
    TOP = 2,
    BOTTOM = 3,
    NEAR = 4,
    FAR = 5
}

export class Frustum extends AbstractAlgebraPrimitive {

    constructor(elements?: ArrayLike<number>) {
        super();
        if (elements) {
            for (let i = 0; i < 24; i++) {
                this.elements[i] = elements[i];
            }
        }
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.FRUSTUM;
    }

    protected init(): Float32Array {
        return new Float32Array(24).fill(0);
    }

    public getPlane(plane: FrustumPlane, out: Plane): Plane {
        const offset = plane * 4;
        out.setNormal(this.elements[offset], this.elements[offset + 1], this.elements[offset + 2])
        out.d = this.elements[offset + 3];
        return out;
    }

    public setPlane(plane: FrustumPlane, normalX: number, normalY: number, normalZ: number, d: number): void {
        const offset = plane * 4;
        this.elements[offset] = normalX;
        this.elements[offset + 1] = normalY;
        this.elements[offset + 2] = normalZ;
        this.elements[offset + 3] = d;
    }

}