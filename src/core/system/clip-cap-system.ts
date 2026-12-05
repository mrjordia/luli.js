import { AbstractSystem } from './abstract-system';
import { Entity } from '../entity';
import { COMPONENT_TYPE, SYSTEM_PRIORITY, SYSTEM_TYPE } from '../../constant';
import { ClipCapComponent } from '../../graphic/clip-cap-component';

/**
 * 同一场景被多个 Viewport 渲染时，每帧只同步一次封口面片。
 */
const sceneClipCapFrame = new WeakMap<object, number>();

/**
 * 裁剪封口同步系统。
 *
 * 优先级 4800：位于 Transform(1000)/Attachment/Camera/Light/Particle 之后、Render(5000) 之前，
 * 此时目标实体的世界矩阵与本帧裁剪平面都已就绪，cap 面片能在渲染收集命令前完成摆放。
 */
export class ClipCapSystem extends AbstractSystem {
    public readonly type = SYSTEM_TYPE.CLIP_CAP;
    public readonly priority = SYSTEM_PRIORITY.CLIP_CAP;

    public update(_delta: number, entities: Entity[], frameId?: number): void {
        if (frameId !== undefined) {
            if (sceneClipCapFrame.get(entities) === frameId) return;
            sceneClipCapFrame.set(entities, frameId);
        }

        const traverse = (entity: Entity): void => {
            if (!entity.enabled) return;
            const component = entity.getComponent<ClipCapComponent>(COMPONENT_TYPE.CLIP_CAP);
            if (component?.enabled) {
                component.sync();
            }
            entity.children.forEach(traverse);
        };

        entities.forEach(traverse);
    }
}
