import { AbstractResource } from '../../../core/resource/abstract-resource';
import { ResourceManager } from '../../../core/resource/resource-manager';
import { RESOURCE_TYPE } from '../../../constant';
import { Skeleton } from '../../../animation/skeleton';
import { AnimationClip } from '../../../animation/animation-clip';
import { GltfSkeletonBuildResult } from './gltf-skeleton-builder';
import { GltfAnimationBuildResult } from './gltf-animation-builder';

/** 可复用的骨架资源包装 */
export class SkeletonResource extends AbstractResource {
    public readonly type = RESOURCE_TYPE.SKELETON;

    constructor(
        public readonly name: string,
        public readonly result: GltfSkeletonBuildResult
    ) {
        super();
        ResourceManager.instance.register(this);
    }

    public get skeleton(): Skeleton {
        return this.result.skeleton;
    }

    public destroy(): void {
        this.destroyed = true;
    }

    public recreate(): void {
        // 纯 CPU 数据，无需重建；revision 用于通知依赖方
        this.markRecreated();
    }
}

/** 可复用的动画剪辑资源包装 */
export class AnimationClipResource extends AbstractResource {
    public readonly type = RESOURCE_TYPE.ANIMATION_CLIP;

    constructor(
        public readonly name: string,
        public readonly result: GltfAnimationBuildResult
    ) {
        super();
        ResourceManager.instance.register(this);
    }

    public get clip(): AnimationClip {
        return this.result.clip;
    }

    public destroy(): void {
        this.destroyed = true;
    }

    public recreate(): void {
        this.markRecreated();
    }
}
