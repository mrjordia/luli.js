import { COMPONENT_TYPE, PASS_NAME, PASS_PRIORITY } from '../../constant';
import { RenderPass } from './render-pass';
import type { Renderer } from '../renderer';
import type { Viewport } from '../viewport';
import type { Entity } from '../entity';
import type { GpgpuComputeComponent } from '../../gpgpu/gpgpu-compute-component';
import type { GpgpuRunner } from '../../gpgpu/gpgpu-runner';

/**
 * GPGPU 入队 Pass（优先级 20，早于粒子 ComputePass 的 25）。
 *
 * 只做"收集并入队"，不直接编码：命令由 `RenderCommandQueue.submit()` 统一
 * 先编码 compute、再编码回读拷贝、最后编码 RenderPass。
 *
 * 两个来源：
 *  1. 场景内 `GpgpuComputeComponent`（按实体树遍历，受 enabled 控制）；
 *  2. `addRunner()` 注册的独立 Runner（不依赖场景实体）。
 */
export class GpgpuPass extends RenderPass {
    public readonly name = PASS_NAME.GPGPU;
    public readonly priority = PASS_PRIORITY.GPGPU;

    private readonly _runners = new Set<GpgpuRunner>();

    /** 注册独立 Runner（与场景无关；由 Pass 生命周期管理引用，不负责销毁） */
    public addRunner(runner: GpgpuRunner): this {
        this._runners.add(runner);
        return this;
    }

    public removeRunner(runner: GpgpuRunner): this {
        this._runners.delete(runner);
        return this;
    }

    public get runners(): ReadonlySet<GpgpuRunner> {
        return this._runners;
    }

    public render(_renderer: Renderer, viewport: Viewport): void {
        const queue = viewport.commandQueue;

        const traverse = (entity: Entity): void => {
            if (!entity.enabled) return;
            const component = entity.getComponent<GpgpuComputeComponent>(COMPONENT_TYPE.GPGPU);
            if (component?.enabled) {
                component.enqueue(queue);
            }
            entity.children.forEach(traverse);
        };

        viewport.scene.rootEntities.forEach(traverse);
        this._runners.forEach(runner => runner.enqueue(queue));
    }

    public destroy(): void {
        this._runners.clear();
    }
}
