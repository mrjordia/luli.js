import { AbstractAlgebraPrimitive } from "./abstract-algebra-primitive";
import { Vector3 } from './vector3';
import * as Algebra from './algebra';
import { EPSILON } from './algebra';
import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";

/**
 * 轴对齐包围盒（AABB）：min(x, y, z) 与 max(x, y, z)。
 *
 * @remarks
 * 以 `Float32Array(6)` 存储：`[minX, minY, minZ, maxX, maxY, maxZ]`。
 * 默认构造为位于原点、半边长 `EPSILON` 的退化盒，便于后续做 min/max 合并。
 * 常用于视锥剔除（`Geometry.aabbFrustumIntersect`）与射线拾取（`rayAabb`）。
 * @group 数学
 */
export class Aabb extends AbstractAlgebraPrimitive {

    /**
     * @param minX 最小 X，默认 `-EPSILON`
     * @param minY 最小 Y，默认 `-EPSILON`
     * @param minZ 最小 Z，默认 `-EPSILON`
     * @param maxX 最大 X，默认 `EPSILON`
     * @param maxY 最大 Y，默认 `EPSILON`
     * @param maxZ 最大 Z，默认 `EPSILON`
     */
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

    /** 最小 X */
    public get minX(): number { return this.elements[0]; }

    public set minX(val: number) { this.elements[0] = val; }

    /** 最小 Y */
    public get minY(): number { return this.elements[1]; }

    public set minY(val: number) { this.elements[1] = val; }

    /** 最小 Z */
    public get minZ(): number { return this.elements[2]; }

    public set minZ(val: number) { this.elements[2] = val; }

    /** 最大 X */
    public get maxX(): number { return this.elements[3]; }

    public set maxX(val: number) { this.elements[3] = val; }

    /** 最大 Y */
    public get maxY(): number { return this.elements[4]; }

    public set maxY(val: number) { this.elements[4] = val; }

    /** 最大 Z */
    public get maxZ(): number { return this.elements[5]; }

    public set maxZ(val: number) { this.elements[5] = val; }

    /**
     * 读取最小角点（min.x, min.y, min.z）。
     * @param out 输出向量
     * @returns 写入最小角点后的 `out`
     */
    public getMin(out: Vector3): Vector3 {
        Algebra.Set3(out, this.elements[0], this.elements[1], this.elements[2]);
        return out;
    }

    /**
     * 设置最小角点。
     * @param x 最小 X
     * @param y 最小 Y
     * @param z 最小 Z
     * @returns 自身，支持链式调用
     */
    public setMin(x: number, y: number, z: number): Aabb {
        this.elements[0] = x;
        this.elements[1] = y;
        this.elements[2] = z;
        return this;
    }

    /**
     * 读取最大角点（max.x, max.y, max.z）。
     * @param out 输出向量
     * @returns 写入最大角点后的 `out`
     */
    public getMax(out: Vector3): Vector3 {
        Algebra.Set3(out, this.elements[3], this.elements[4], this.elements[5]);
        return out;
    }

    /**
     * 设置最大角点。
     * @param x 最大 X
     * @param y 最大 Y
     * @param z 最大 Z
     * @returns 自身，支持链式调用
     */
    public setMax(x: number, y: number, z: number): Aabb {
        this.elements[3] = x;
        this.elements[4] = y;
        this.elements[5] = z;
        return this;
    }
}