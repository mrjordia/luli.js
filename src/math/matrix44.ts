import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Matrix33 } from "./matrix33";

/**
 * 4×4 矩阵（列主序存储）。
 *
 * @remarks
 * `elements` 按列主序排列，共 16 个分量，可直接作为 WGSL `mat4x4<f32>` 上传。
 * 默认值为单位矩阵；引擎中的世界变换与 View-Projection 均使用该类型。
 * @group 数学
 */
class Matrix44 extends Matrix33 {

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.MATRIX44;
    }

    protected init(): Float32Array {
        return new Float32Array([
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1
        ]);
    }

    /**
     * 按「行」设置矩阵元素（内部按列主序换算到正确的存储位置）。
     * @param rowIndex 行号（0..3）
     * @param e1 第 0 列
     * @param e2 第 1 列
     * @param e3 第 2 列
     * @param e4 第 3 列
     * @returns 自身，支持链式调用
     */
    public setRow(rowIndex: number, e1: number, e2: number, e3: number, e4: number): Matrix44 {
        this.elements[0 * 4 + rowIndex] = e1;
        this.elements[1 * 4 + rowIndex] = e2;
        this.elements[2 * 4 + rowIndex] = e3;
        this.elements[3 * 4 + rowIndex] = e4;
        return this;
    }

    /**
     * 按「列」设置矩阵元素（列主序下对应连续 4 个分量）。
     * @param index 列号（0..3）
     * @param e1 第 0 行
     * @param e2 第 1 行
     * @param e3 第 2 行
     * @param e4 第 3 行
     * @returns 自身，支持链式调用
     */
    public setColumn(index: number, e1: number, e2: number, e3: number, e4: number): Matrix44 {
        const ofs = index * 4;
        this.elements[ofs] = e1;
        this.elements[ofs + 1] = e2;
        this.elements[ofs + 2] = e3;
        this.elements[ofs + 3] = e4;
        return this;
    }

}

export { Matrix44 };