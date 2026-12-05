import { AbstractSystem } from './abstract-system';
import { Entity } from '../entity';
import { BoneAttachmentComponent } from '../../animation/bone-attachment-component';
import { SkeletonComponent } from '../../animation/skeleton-component';
import { COMPONENT_TYPE, SYSTEM_PRIORITY, SYSTEM_TYPE } from '../../constant';
import { Matrix44 } from '../../math/matrix44';
import * as Algebra from '../../math/algebra';

/**
 * 骨骼挂点系统。
 * 在 TransformSystem 之后、渲染之前，把附加实体同步到骨骼世界矩阵。
 */
export class AttachmentSystem extends AbstractSystem {
    public readonly type = SYSTEM_TYPE.ATTACHMENT;
    public readonly priority = SYSTEM_PRIORITY.ATTACHMENT;

    private readonly _boneWorld = new Matrix44();
    private readonly _inverseParent = new Matrix44();
    private readonly _local = new Matrix44();

    public update(_delta: number, entities: Entity[]): void {
        const traverse = (entity: Entity): void => {
            if (!entity.enabled) return;

            const attachment = entity.getComponent<BoneAttachmentComponent>(
                COMPONENT_TYPE.BONE_ATTACHMENT
            );
            if (attachment?.enabled) {
                this._apply(entity, attachment);
            }

            entity.children.forEach(traverse);
        };

        entities.forEach(traverse);
    }

    private _apply(entity: Entity, attachment: BoneAttachmentComponent): void {
        const skeletonComponent = this._resolveSkeleton(entity, attachment);
        if (!skeletonComponent?.enabled) return;

        const skeletonEntity = skeletonComponent.entity;
        if (!skeletonEntity) return;

        const boneIndex = attachment.resolveBoneIndex(skeletonComponent.skeleton);
        if (boneIndex < 0 || boneIndex >= skeletonComponent.boneWorldMatrices.length) {
            return;
        }

        const transform = entity.transformComponent;
        const parentWorld = entity.parent?.worldMatrix ?? null;

        // mesh space -> world -> attachment local
        Algebra.MultiplyMat44(
            skeletonEntity.worldMatrix,
            skeletonComponent.boneWorldMatrices[boneIndex],
            this._boneWorld
        );
        Algebra.MultiplyMat44(this._boneWorld, attachment.offset, this._boneWorld);

        if (parentWorld) {
            Algebra.InvertAffine(parentWorld, this._inverseParent);
            Algebra.MultiplyMat44(this._inverseParent, this._boneWorld, this._local);
        } else {
            Algebra.Copy(this._boneWorld, this._local);
        }

        transform.localMatrix = this._local;
        transform.updateWorldMatrix(parentWorld ?? undefined);
    }

    private _resolveSkeleton(
        entity: Entity,
        attachment: BoneAttachmentComponent
    ): SkeletonComponent | null {
        const target = attachment.skeletonEntity;
        if (target) {
            return target.getComponent<SkeletonComponent>(COMPONENT_TYPE.SKELETON)
                ?? target.getComponentInHierarchy<SkeletonComponent>(COMPONENT_TYPE.SKELETON);
        }
        return entity.getComponentInHierarchy<SkeletonComponent>(COMPONENT_TYPE.SKELETON);
    }
}
