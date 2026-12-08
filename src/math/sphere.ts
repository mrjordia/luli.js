import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Vector3 } from "./vector3";

/**
 * 包围球（center.xyz + radius）。
 *
 * @remarks
 * 以 `Float32Array(4)` 存储：`[0..2]` 为球心坐标，`[3]` 为半径；
 * 常用于视锥剔除与射线拾取的粗筛。
 * @group 数学
 */
export class Sphere extends Vector3 {

    /**
     * @param x 球心 X，默认 0
     * @param y 球心 Y，默认 0
     * @param z 球心 Z，默认 0
     * @param radius 半径，默认 0.5
     */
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

    /** 半径 */
    public get radius(): number {
        return this.elements[3];
    }
    public set radius(radius: number) {
        this.elements[3] = radius;
    }

    /**
     * 读取球心坐标。
     * @param out 输出向量
     * @returns 写入球心后的 `out`
     */
    public getCenter(out: Vector3): Vector3 {
        return out.set(this.x, this.y, this.z);
    }

    /**
     * 设置球心坐标。
     * @param x 球心 X
     * @param y 球心 Y
     * @param z 球心 Z
     * @returns 自身，支持链式调用
     */
    public setCenter(x: number, y: number, z: number): this {
        this.x = x;
        this.y = y;
        this.z = z;
        return this;
    }
}