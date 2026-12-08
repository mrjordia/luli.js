import {
    ANIMATION_VALUE_TYPE,
    AnimationTarget,
    animationTargetKey,
} from './animation-target';

/**
 * 非骨骼目标的属性绑定。
 *
 * - get 可选：用于把当前值作为权重不足 1 时的基姿态；
 * - set 接收已归一化的分量数组（长度 = components）。
 */
export interface AnimationBinding {
    readonly key: string;
    readonly target: AnimationTarget;
    readonly valueType: ANIMATION_VALUE_TYPE;
    readonly components: number;
    get?(out: Float32Array): void;
    set(values: Float32Array, components: number): void;
}

/**
 * 创建动画绑定的选项（目标对象 / 属性 + 采样值描述）。
 * @group 动画
 */
export interface CreateAnimationBindingOptions {
    target: AnimationTarget;
    valueType: ANIMATION_VALUE_TYPE;
    components: number;
    set(values: Float32Array, components: number): void;
    get?(out: Float32Array): void;
}

/**
 * 创建动画绑定：把动画通道的采样值写入指定目标对象的属性。
 * @param options 绑定选项
 * @returns 动画绑定对象
 * @group 动画
 */
export function createAnimationBinding(options: CreateAnimationBindingOptions): AnimationBinding {
    if (!Number.isInteger(options.components) || options.components <= 0) {
        throw new Error(`[AnimationBinding] 非法分量数: ${options.components}`);
    }
    return {
        key: animationTargetKey(options.target),
        target: options.target,
        valueType: options.valueType,
        components: options.components,
        get: options.get,
        set: options.set,
    };
}
