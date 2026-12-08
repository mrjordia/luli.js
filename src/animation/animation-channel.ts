import { ANIMATION_INTERPOLATE } from '../constant';
import {
    ANIMATION_VALUE_TYPE,
    AnimationTarget,
    animationValueComponents,
} from './animation-target';

/**
 * SoA 动画通道：目标 + 值类型 + 时间/数值/切线。
 * values 按 keyframe 连续排列：values[keyIndex * components + component]。
 * CUBIC_SPLINE 时 inTangents / outTangents 使用相同的 keyframe 布局。
 */
export interface AnimationChannel {
    target: AnimationTarget;
    valueType: ANIMATION_VALUE_TYPE;
    components: number;
    interpolation: ANIMATION_INTERPOLATE;
    times: Float32Array;
    values: Float32Array;
    /** 每个关键帧的入切线，长度 = times.length * components */
    inTangents: Float32Array | null;
    /** 每个关键帧的出切线，长度 = times.length * components */
    outTangents: Float32Array | null;
    /** 最后一个关键帧时间（秒） */
    duration: number;
}

/**
 * 创建动画通道的选项。
 * @group 动画
 */
export interface CreateAnimationChannelOptions {
    target: AnimationTarget;
    valueType: ANIMATION_VALUE_TYPE;
    interpolation: ANIMATION_INTERPOLATE;
    times: Float32Array;
    values: Float32Array;
    /** FLOAT_ARRAY 必填；其它类型默认使用值类型分量数 */
    components?: number;
    inTangents?: Float32Array | null;
    outTangents?: Float32Array | null;
}

function fail(message: string): never {
    throw new Error(`[AnimationChannel] ${message}`);
}

/**
 * 创建并校验通道。
 * 数据非法时抛错，避免把坏数据带进每帧采样。
 */
export function createAnimationChannel(
    options: CreateAnimationChannelOptions
): AnimationChannel {
    const { target, valueType, interpolation, times, values } = options;
    const components = options.components ?? animationValueComponents(valueType);

    if (components <= 0) fail(`valueType=${valueType} 需要显式 components`);
    if (!Number.isInteger(components)) fail(`components 必须是整数: ${components}`);
    if (times.length === 0) fail(`目标 ${target.kind}:${target.key}.${target.property} 没有关键帧`);
    if (values.length !== times.length * components) {
        fail(
            `目标 ${target.kind}:${target.key}.${target.property} 的 values 长度 ` +
            `${values.length} != times(${times.length}) * components(${components})`
        );
    }

    let previous = -Infinity;
    for (let i = 0; i < times.length; i++) {
        const time = times[i];
        if (!Number.isFinite(time)) fail(`关键帧时间包含非法值: ${time}`);
        if (time < previous) fail(`关键帧时间必须升序: ${times[i - 1]} -> ${time}`);
        previous = time;
    }

    const cubic = interpolation === ANIMATION_INTERPOLATE.CUBIC_SPLINE;
    if (cubic) {
        if (
            !options.inTangents ||
            !options.outTangents ||
            options.inTangents.length !== values.length ||
            options.outTangents.length !== values.length
        ) {
            fail(
                `CUBIC_SPLINE 目标 ${target.kind}:${target.key}.${target.property} ` +
                '缺少完整切线'
            );
        }
    }

    return {
        target,
        valueType,
        components,
        interpolation,
        times,
        values,
        inTangents: cubic ? options.inTangents! : null,
        outTangents: cubic ? options.outTangents! : null,
        duration: times[times.length - 1],
    };
}
