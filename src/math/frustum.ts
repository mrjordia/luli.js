import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";
import { Plane } from "./plane";

/** 视锥的 6 个裁剪面对应的索引。 */
export enum FrustumPlane {
    LEFT = 0,
    RIGHT = 1,
    TOP = 2,
    BOTTOM = 3,
    NEAR = 4,
    FAR = 5
}

/**
 * 视锥体：由 6 个裁剪面（{@link FrustumPlane}）组成的平截头体，用于视锥剔除。
 *
 * @remarks
 * 以 `Float32Array(24)` 存储，每 4 个分量为一个 {@link Plane}（法线 xyz + 常数项 d），
 * 索引顺序见 {@link FrustumPlane}。通常由 View-Projection 矩阵经
 * `Algebra.FrustumFromViewProjection` 生成。
 * @group 数学
 */
export class Frustum extends AbstractAlgebraPrimitive {

    /**
     * @param elements 可选的 24 个初始分量（按 6 个平面顺序）；省略时初始化为 0
     */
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

    /**
     * 读取指定裁剪面。
     * @param plane 裁剪面枚举
     * @param out 输出平面
     * @returns 写入后的平面 `out`
     */
    public getPlane(plane: FrustumPlane, out: Plane): Plane {
        const offset = plane * 4;
        out.setNormal(this.elements[offset], this.elements[offset + 1], this.elements[offset + 2])
        out.d = this.elements[offset + 3];
        return out;
    }

    /**
     * 设置指定裁剪面。
     * @param plane 裁剪面枚举
     * @param normalX 法线 X
     * @param normalY 法线 Y
     * @param normalZ 法线 Z
     * @param d 常数项
     */
    public setPlane(plane: FrustumPlane, normalX: number, normalY: number, normalZ: number, d: number): void {
        const offset = plane * 4;
        this.elements[offset] = normalX;
        this.elements[offset + 1] = normalY;
        this.elements[offset + 2] = normalZ;
        this.elements[offset + 3] = d;
    }

}