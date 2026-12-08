import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";

/**
 * 三通道颜色（r, g, b）。
 *
 * @remarks
 * 分量通常位于 `[0, 1]`（线性空间或 sRGB 由使用处决定），以 `Float32Array(3)` 存储。
 * 与 `Algebra` 提供的通用向量函数可互操作。
 * @group 数学
 */
class Color3 extends AbstractAlgebraPrimitive {

    /**
     * @param r 红色分量，默认 1
     * @param g 绿色分量，默认 1
     * @param b 蓝色分量，默认 1
     */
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

    /** 红色分量 */
    public get r(): number {
        return this.elements[0];
    }
    public set r(r: number) {
        this.elements[0] = r;
    }
    /** 绿色分量 */
    public get g(): number {
        return this.elements[1];
    }
    public set g(g: number) {
        this.elements[1] = g;
    }
    /** 蓝色分量 */
    public get b(): number {
        return this.elements[2];
    }
    public set b(b: number) {
        this.elements[2] = b;
    }
}

export { Color3 };