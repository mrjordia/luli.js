import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";

class Color3 extends AbstractAlgebraPrimitive {

    constructor(r?: number, g?: number, b?: number) {
        super();
        this.elements[0] = r ?? 1;
        this.elements[1] = g ?? 1;
        this.elements[2] = b ?? 1;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.COLOR3;
    }

    protected init(): Float32Array {
        return new Float32Array(3).fill(0);
    }

    public get r(): number {
        return this.elements[0];
    }
    public set r(r: number) {
        this.elements[0] = r;
    }
    public get g(): number {
        return this.elements[1];
    }
    public set g(g: number) {
        this.elements[1] = g;
    }
    public get b(): number {
        return this.elements[2];
    }
    public set b(b: number) {
        this.elements[2] = b;
    }
}

export { Color3 };