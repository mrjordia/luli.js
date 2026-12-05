import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Color3 } from "./color3";

class Color4 extends Color3 {

    constructor(r?: number, g?: number, b?: number, a?: number) {
        super(r, g, b);
        this.elements[3] = a ?? 1;
    }

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.COLOR4;
    }

    protected init(): Float32Array {
        return new Float32Array(4).fill(0);
    }

    public get a(): number {
        return this.elements[3];
    }
    public set a(a: number) {
        this.elements[3] = a;
    }
}

export { Color4 };