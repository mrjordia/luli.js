import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";
import * as Algebra from "./algebra";
import { Vector3 } from "./vector3";

/**
 * 平面：方程为 `normal · x + d = 0`（法线 + 常数项）。
 *
 * @remarks
 * 以 `Float32Array(4)` 存储：`[nx, ny, nz, d]`，法线一般为单位向量。
 * 视锥的 6 个裁剪面即由平面组成，见 `Frustum`。
 * @group 数学
 */
export class Plane extends AbstractAlgebraPrimitive {

    /**
     * @param normalX 法线 X，默认 0
     * @param normalY 法线 Y，默认 1
     * @param normalZ 法线 Z，默认 0
     * @param d 常数项，默认 0
     */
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

    /**
     * 读取平面法线。
     * @param out 输出向量
     * @returns 写入法线后的 `out`
     */
    public getNormal(out: Vector3): Vector3 {
        return Algebra.Set3(out, this.elements[0], this.elements[1], this.elements[2]);
    }

    /**
     * 设置平面法线（不改变常数项 `d`）。
     * @param normalX 法线 X
     * @param normalY 法线 Y
     * @param normalZ 法线 Z
     * @returns 自身，支持链式调用
     */
    public setNormal(normalX: number, normalY: number, normalZ: number): Plane {
        this.elements[0] = normalX;
        this.elements[1] = normalY;
        this.elements[2] = normalZ;
        return this;
    }

    /** 平面方程常数项 `d` */
    public get d(): number {
        return this.elements[3];
    }

    public set d(v: number) {
        this.elements[3] = v;
    }

}