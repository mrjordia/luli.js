/**
 * 根运动（Root Motion）选项。
 * @group 动画
 */
export interface RootMotionOptions {
    /** 是否启用根运动提取，默认 false */
    enabled?: boolean;
    /** 根骨骼名称；默认使用 skeleton.rootBoneIndex */
    boneName?: string;
    /** 根骨骼索引；优先级高于 boneName */
    boneIndex?: number;
    /** 是否把 delta 直接写入实体 Transform，默认 true */
    applyToEntity?: boolean;
    /** 是否把根骨骼平移从最终姿态中剥离，默认 true */
    stripTranslation?: boolean;
}

/** 根运动默认选项。 */
export const DEFAULT_ROOT_MOTION_OPTIONS: Required<RootMotionOptions> = {
    enabled: false,
    boneName: '',
    boneIndex: -1,
    applyToEntity: true,
    stripTranslation: true,
};
