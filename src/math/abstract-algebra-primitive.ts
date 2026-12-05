import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { isNull } from "../util/nullable";

abstract class AbstractAlgebraPrimitive {

    public readonly elements: Float32Array;

    constructor() {
        this.elements = this.init();
    }

    public abstract get type(): ALGEBRA_PRIMITIVE_TYPE;

    protected abstract init(): Float32Array;

    public set(...elements: Array<number>): this {
        const es = this.elements;
        for (let i = 0; i < es.length; i++) {
            if (isNull(elements[i])) break;
            es[i] = elements[i];
        }
        return this;
    }

}

export { AbstractAlgebraPrimitive };