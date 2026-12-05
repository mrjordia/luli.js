import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { Matrix33 } from "./matrix33";

/**
 * 4x4矩阵，列主序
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

    public setRow(rowIndex: number, e1: number, e2: number, e3: number, e4: number): Matrix44 {
        this.elements[0 * 4 + rowIndex] = e1;
        this.elements[1 * 4 + rowIndex] = e2;
        this.elements[2 * 4 + rowIndex] = e3;
        this.elements[3 * 4 + rowIndex] = e4;
        return this;
    }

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