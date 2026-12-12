import * as Algebra from '../../math/algebra';
import type { Sphere } from '../../math/sphere';
import type { GraphicComponent } from '../../graphic/graphic-component';

/**
 * 把图形组件的**聚合包围球**变换到世界空间。
 *
 * @remarks
 * 这是"组件在世界空间占多大范围"的**唯一口径**，三个消费者必须共用：
 *  - `RenderSystem` 的视锥剔除；
 *  - `SpatialIndex` 的条目包围体（`_writeBounds`）；
 *  - `Raycaster` 的候选粗筛。
 *
 * 三者若各写一份变换，就会出现"索引里命中、窄相位判不中"这类只在特定缩放下复现的漂移。
 * 实例批的包围球由组件自己聚合（`InstancedMeshComponent.localBoundingSphere`），
 * 因此这里对普通组件与实例批同样适用。
 * @param component 图形组件（必须已挂载到实体）
 * @param out 输出世界空间包围球
 * @returns 写入后的 `out`；未挂载时原样返回
 */
export function writeComponentWorldSphere(component: GraphicComponent, out: Sphere): Sphere {
    const entity = component.entity;
    if (!entity) return out;
    // 注意：TransformSphereByMat44 返回的是"最大缩放"数值，这里统一返回 out，便于链式使用
    Algebra.TransformSphereByMat44(
        component.localBoundingSphere,
        entity.transformComponent.worldMatrix,
        out
    );
    return out;
}
