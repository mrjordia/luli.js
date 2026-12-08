import { ALGEBRA_PRIMITIVE_TYPE } from "../constant";
import { isNull } from "../util/nullable";

/**
 * 代数图元抽象基类。
 *
 * @remarks
 * 所有数学图元（向量、颜色、矩阵、四元数、包围体等）都以一段扁平 `Float32Array`
 * 作为底层存储，便于直接上传到 GPU 或参与 `Algebra` 中的原地运算。
 * 子类通过实现受保护的 `init` 决定分量个数与默认值，通过 `type` 暴露
 * {@link ALGEBRA_PRIMITIVE_TYPE} 以便泛型运算分发。
 * @group 数学
 */
abstract class AbstractAlgebraPrimitive {

    /** 扁平数值存储；长度由子类 `init` 决定（如 Vector3 为 3、Matrix44 为 16）。 */
    public readonly elements: Float32Array;

    constructor() {
        this.elements = this.init();
    }

    /** 图元类型标识。 */
    public abstract get type(): ALGEBRA_PRIMITIVE_TYPE;

    /** 初始化底层存储（定义分量个数与默认值）。 */
    protected abstract init(): Float32Array;

    /**
     * 批量覆盖分量值（按顺序写入，未提供的分量保持不变）。
     * @param elements 依次写入的分量值
     * @returns 自身，支持链式调用
     */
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