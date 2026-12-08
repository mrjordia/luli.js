import { ANIMATION_TRACK_TYPE } from '../constant';

/**
 * 动画可以驱动的目标类型。
 * @group 动画
 */
export enum ANIMATION_TARGET_KIND {
    BONE = 'bone',
    NODE = 'node',
    MORPH = 'morph',
    MATERIAL = 'material',
    CUSTOM = 'custom',
}

/**
 * 动画值类型；决定插值策略与分量数量。
 * @group 动画
 */
export enum ANIMATION_VALUE_TYPE {
    FLOAT = 'float',
    VECTOR2 = 'vector2',
    VECTOR3 = 'vector3',
    VECTOR4 = 'vector4',
    QUATERNION = 'quaternion',
    COLOR3 = 'color3',
    COLOR4 = 'color4',
    MATRIX44 = 'matrix44',
    /** 动态分量数组，例如 morph weights；分量数由 channel.components 指定 */
    FLOAT_ARRAY = 'floatArray',
}

/**
 * 通用动画目标。
 * - BONE：key = 骨骼索引，property = translation / rotation / scale；
 * - NODE：key = glTF node 索引或用户自定义节点 key，property 同上；
 * - MORPH：key = 节点/网格 key，property = weights；
 * - MATERIAL：key = 材质 key，property = 属性名；
 * - CUSTOM：key = 绑定 key，property = 子属性名。
 * @group 动画
 */
export interface AnimationTarget {
    /** 目标种类。 */
    kind: ANIMATION_TARGET_KIND;
    /** 目标标识（骨骼索引 / 节点 key / 材质 key 等）。 */
    key: string | number;
    /** 属性名（如 translation / rotation / scale / weights）。 */
    property: string;
    /** 可选数组下标（morph 权重、材质数组属性等） */
    index?: number;
}

/**
 * 生成稳定的目标键（用于 binding / channel 索引）。
 * @param target 动画目标
 * @returns `kind:key:property[#index]` 形式的字符串
 * @group 动画
 */
export function animationTargetKey(target: AnimationTarget): string {
    const index = target.index === undefined ? '' : `#${target.index}`;
    return `${target.kind}:${target.key}:${target.property}${index}`;
}

/**
 * 取值类型的默认分量数（`FLOAT_ARRAY` 返回 0，由 channel 自行指定）。
 * @param type 值类型
 * @returns 分量数量
 * @group 动画
 */
export function animationValueComponents(type: ANIMATION_VALUE_TYPE): number {
    switch (type) {
        case ANIMATION_VALUE_TYPE.FLOAT: return 1;
        case ANIMATION_VALUE_TYPE.VECTOR2: return 2;
        case ANIMATION_VALUE_TYPE.VECTOR3:
        case ANIMATION_VALUE_TYPE.COLOR3: return 3;
        case ANIMATION_VALUE_TYPE.VECTOR4:
        case ANIMATION_VALUE_TYPE.QUATERNION:
        case ANIMATION_VALUE_TYPE.COLOR4: return 4;
        case ANIMATION_VALUE_TYPE.MATRIX44: return 16;
        case ANIMATION_VALUE_TYPE.FLOAT_ARRAY: return 0;
        default: return 1;
    }
}

/**
 * 骨骼属性名转旧的 TRS 枚举（用于 O(1) 骨骼通道索引）。
 * @param property 属性名（translation / rotation / scale）
 * @returns 对应轨道类型；非 TRS 属性返回 null
 * @group 动画
 */
export function animationTrackTypeForProperty(property: string): ANIMATION_TRACK_TYPE | null {
    switch (property) {
        case 'translation': return ANIMATION_TRACK_TYPE.TRANSLATION;
        case 'rotation': return ANIMATION_TRACK_TYPE.ROTATION;
        case 'scale': return ANIMATION_TRACK_TYPE.SCALE;
        default: return null;
    }
}

/**
 * 判断值类型是否使用四元数插值。
 * @param type 值类型
 * @returns 使用四元数插值返回 `true`
 * @group 动画
 */
export function animationValueIsQuaternion(type: ANIMATION_VALUE_TYPE): boolean {
    return type === ANIMATION_VALUE_TYPE.QUATERNION;
}
