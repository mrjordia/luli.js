import { Component, ComponentConfig } from '../core/component';
import { COMPONENT_TYPE } from '../constant';
import { Matrix44 } from '../math/matrix44';
import * as Algebra from '../math/algebra';
import type { Entity } from '../core/entity';
import type { Skeleton } from './skeleton';

/**
 * 骨骼挂点组件配置。
 * @group 动画
 */
export interface BoneAttachmentComponentConfig extends ComponentConfig {
    /** 目标骨骼名称或索引 */
    bone?: string | number;
    /** 骨架所在实体；不填时沿当前实体父链查找 */
    skeletonEntity?: Entity | null;
    /** 骨骼空间附加偏移，默认单位矩阵 */
    offset?: Matrix44;
}

/**
 * 把实体附加到骨架的指定骨骼上（武器、饰品、挂点特效）。
 * 由 AttachmentSystem 在 TransformSystem 之后同步。
 */
export class BoneAttachmentComponent extends Component {
    public boneName: string | null;
    public boneIndex: number;
    public skeletonEntity: Entity | null;
    public readonly offset: Matrix44;

    constructor(config: BoneAttachmentComponentConfig = {}) {
        super(COMPONENT_TYPE.BONE_ATTACHMENT, config);
        if (typeof config.bone === 'number') {
            this.boneIndex = config.bone;
            this.boneName = null;
        } else {
            this.boneIndex = -1;
            this.boneName = config.bone ?? null;
        }
        this.skeletonEntity = config.skeletonEntity ?? null;
        this.offset = new Matrix44();
        if (config.offset) Algebra.Copy(config.offset, this.offset);
    }

    public setBone(bone: string | number): void {
        if (typeof bone === 'number') {
            this.boneIndex = bone;
            this.boneName = null;
        } else {
            this.boneIndex = -1;
            this.boneName = bone;
        }
    }

    public setOffset(offset: Matrix44): void {
        Algebra.Copy(offset, this.offset);
    }

    /** 解析骨骼索引；名称不存在时返回 -1 */
    public resolveBoneIndex(skeleton: Skeleton): number {
        if (this.boneIndex >= 0 && this.boneIndex < skeleton.getBoneCount()) {
            return this.boneIndex;
        }
        if (this.boneName) {
            return skeleton.getBoneByName(this.boneName)?.index ?? -1;
        }
        return -1;
    }
}
