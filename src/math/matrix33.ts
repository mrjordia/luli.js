import { ALGEBRA_PRIMITIVE_TYPE } from '../constant';
import { AbstractAlgebraPrimitive } from './abstract-algebra-primitive';

/**
 * 3×3矩阵,列主序
 */
class Matrix33 extends AbstractAlgebraPrimitive {

    public get type(): ALGEBRA_PRIMITIVE_TYPE {
        return ALGEBRA_PRIMITIVE_TYPE.MATRIX33;
    }

    protected init(): Float32Array {
        return new Float32Array([
            1, 0, 0,
            0, 1, 0,
            0, 0, 1
        ]);
    }

}

export { Matrix33 };