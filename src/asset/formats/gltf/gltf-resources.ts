import { AbstractResource } from '../../../core/resource/abstract-resource';
import { ResourceManager } from '../../../core/resource/resource-manager';
import { RESOURCE_TYPE } from '../../../constant';
import { Skeleton } from '../../../animation/skeleton';
import { AnimationClip } from '../../../animation/animation-clip';
import { GltfSkeletonBuildResult } from './gltf-skeleton-builder';
import { GltfAnimationBuildResult } from './gltf-animation-builder';

/**
 * 可复用的骨架资源包装。
 *
 * @remarks
 * 把 glTF 解析出的骨架（{@link GltfSkeletonBuildResult}）包装为可被 {@link ResourceManager}
 * 统一管理的 CPU 资源，供多个蒙皮网格实例共享。
 * @group 资产
 */
export class SkeletonResource extends AbstractResource {
    /** 资源类型（`SKELETON`）。 */
    public readonly type = RESOURCE_TYPE.SKELETON;

    /**
     * @param name 资源名称（用于调试 / 缓存键）
     * @param result 骨架构建结果
     */
    constructor(
        public readonly name: string,
        public readonly result: GltfSkeletonBuildResult
    ) {
        super();
        ResourceManager.instance.register(this);
    }

    /**
     * 底层骨架对象。
     * @returns 骨架实例
     */
    public get skeleton(): Skeleton {
        return this.result.skeleton;
    }

    /** 标记为已销毁（纯 CPU 数据，无 GPU 资源需要释放）。 */
    public destroy(): void {
        this.destroyed = true;
    }

    /** 设备恢复时调用：纯 CPU 数据无需重建，仅递增 revision 通知依赖方。 */
    public recreate(): void {
        // 纯 CPU 数据，无需重建；revision 用于通知依赖方
        this.markRecreated();
    }
}

/**
 * 可复用的动画剪辑资源包装。
 *
 * @remarks
 * 把 glTF 解析出的动画（{@link GltfAnimationBuildResult}）包装为可被 {@link ResourceManager}
 * 统一管理的 CPU 资源，供多个动画实例共享。
 * @group 资产
 */
export class AnimationClipResource extends AbstractResource {
    /** 资源类型（`ANIMATION_CLIP`）。 */
    public readonly type = RESOURCE_TYPE.ANIMATION_CLIP;

    /**
     * @param name 资源名称（用于调试 / 缓存键）
     * @param result 动画构建结果
     */
    constructor(
        public readonly name: string,
        public readonly result: GltfAnimationBuildResult
    ) {
        super();
        ResourceManager.instance.register(this);
    }

    /**
     * 底层动画剪辑对象。
     * @returns 动画剪辑实例
     */
    public get clip(): AnimationClip {
        return this.result.clip;
    }

    /** 标记为已销毁（纯 CPU 数据，无 GPU 资源需要释放）。 */
    public destroy(): void {
        this.destroyed = true;
    }

    /** 设备恢复时调用：纯 CPU 数据无需重建，仅递增 revision 通知依赖方。 */
    public recreate(): void {
        this.markRecreated();
    }
}
