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

export interface CreateAnimationBindingOptions {
    target: AnimationTarget;
    valueType: ANIMATION_VALUE_TYPE;
    components: number;
    set(values: Float32Array, components: number): void;
    get?(out: Float32Array): void;
}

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
