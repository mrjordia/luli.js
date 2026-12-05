import { COMPONENT_TYPE, SYSTEM_PRIORITY, SYSTEM_TYPE } from '../../constant';
import { AbstractSystem } from './abstract-system';
import type { Entity } from '../entity';
import type { GpgpuComputeComponent } from '../../gpgpu/gpgpu-compute-component';

/**
 * 场景根实体数组 → 已推进的帧号。
 * 同一 Scene 被多个 Viewport 渲染时，每帧只推进一次（与粒子系统一致）。
 */
const sceneGpgpuFrame = new WeakMap<object, number>();

/**
 * GPGPU 系统（优先级 4900：粒子之后、渲染之前）。
 *
 * 负责每帧推进 `GpgpuComputeComponent`（打包 uniform / 更新 dispatch 规模）；
 * 真正的 dispatch 入队由 `GpgpuPass` 完成，保证"更新在前、入队在后"。
 */
export class GpgpuSystem extends AbstractSystem {
    public readonly type = SYSTEM_TYPE.GPGPU;
    public readonly priority = SYSTEM_PRIORITY.GPGPU;

    public update(delta: number, entities: Entity[], frameId?: number): void {
        if (frameId !== undefined) {
            if (sceneGpgpuFrame.get(entities) === frameId) return;
            sceneGpgpuFrame.set(entities, frameId);
        }

        const traverse = (entity: Entity): void => {
            if (!entity.enabled) return;
            const component = entity.getComponent<GpgpuComputeComponent>(COMPONENT_TYPE.GPGPU);
            if (component?.enabled) {
                component.update(delta, frameId ?? 0);
            }
            entity.children.forEach(traverse);
        };

        entities.forEach(traverse);
    }
}
