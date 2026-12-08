import { Bone } from './bone';
import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';
import * as Algebra from '../math/algebra';

/** 缺失骨骼通道时的处理策略 */
export enum ANIMATION_MISSING_CHANNEL_MODE {
    /** 将缺失通道视为绑定姿态参与权重（旧行为） */
    BIND = 'bind',
    /** 缺失通道不参与该通道的权重归一化 */
    SKIP = 'skip',
    /** 缺失通道的权重回落到下层姿态 */
    BASE = 'base',
}

/** 多路四元数混合方式 */
export type AnimationQuaternionBlend = 'slerp' | 'nlerp';

/**
 * 姿态混合选项。
 * @group 动画
 */
export interface AnimationPoseBlendOptions {
    /** 缺失通道策略，默认 skip */
    missingChannel?: ANIMATION_MISSING_CHANNEL_MODE;
    /** 四元数混合方式，默认 slerp */
    quaternionBlend?: AnimationQuaternionBlend;
    /** 层权重上限，默认 1；小于 1 会截断层权重，大于 1 允许加法强调 */
    maxLayerWeight?: number;
}

/** 姿态混合默认选项。 */
export const DEFAULT_ANIMATION_POSE_BLEND_OPTIONS: Required<AnimationPoseBlendOptions> = {
    missingChannel: ANIMATION_MISSING_CHANNEL_MODE.SKIP,
    quaternionBlend: 'slerp',
    maxLayerWeight: 1,
};

/**
 * 统一骨骼局部姿态缓冲。
 * 系统求解、层混合、snapshot 捕获都使用该类型。
 */
export class AnimationPoseBuffer {
    public readonly positions: Vector3[] = [];
    public readonly rotations: Quaternion[] = [];
    public readonly scales: Vector3[] = [];

    constructor(boneCount: number = 0) {
        this.ensureCapacity(boneCount);
    }

    public get boneCount(): number {
        return this.positions.length;
    }

    public ensureCapacity(boneCount: number): void {
        while (this.positions.length < boneCount) {
            this.positions.push(new Vector3());
            this.rotations.push(new Quaternion());
            this.scales.push(new Vector3(1, 1, 1));
        }
    }

    /** 重置为骨骼绑定姿态 */
    public resetToBind(bones: ReadonlyArray<Bone>, boneCount: number): void {
        this.ensureCapacity(boneCount);
        for (let i = 0; i < boneCount; i++) {
            const bone = bones[i];
            Algebra.Copy(bone.bindPosition, this.positions[i]);
            Algebra.Copy(bone.bindRotation, this.rotations[i]);
            Algebra.Copy(bone.bindScale, this.scales[i]);
        }
    }

    /** 从另一个姿态缓冲复制 */
    public copyFrom(other: AnimationPoseBuffer): void {
        const count = other.boneCount;
        this.ensureCapacity(count);
        for (let i = 0; i < count; i++) {
            Algebra.Copy(other.positions[i], this.positions[i]);
            Algebra.Copy(other.rotations[i], this.rotations[i]);
            Algebra.Copy(other.scales[i], this.scales[i]);
        }
    }

    public clear(): void {
        this.positions.length = 0;
        this.rotations.length = 0;
        this.scales.length = 0;
    }
}
