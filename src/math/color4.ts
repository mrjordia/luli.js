import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Color3 } from "./color3";

/**
 * 四通道颜色（r, g, b, a）。
 *
 * @remarks
 * 在 {@link Color3} 基础上增加 alpha 通道，以 `Float32Array(4)` 存储；`a` 通常表示不透明度。
 * @group 数学
 */
class Color4 extends Color3 {

    /**
     * @param r 红色分量，默认 1
     * @param g 绿色分量，默认 1
     * @param b 蓝色分量，默认 1
     * @param a 透明度分量，默认 1
     */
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

    /** 透明度（alpha）分量 */
    public get a(): number {
        return this.elements[3];
    }
    public set a(a: number) {
        this.elements[3] = a;
    }
}

export { Color4 };