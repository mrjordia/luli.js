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
 * @group 渲染管
 */
export class GpgpuPass extends RenderPass {
    /** Pass 名称。 */
    public readonly name = PASS_NAME.GPGPU;
    /** 执行优先级（早于粒子 ComputePass）。 */
    public readonly priority = PASS_PRIORITY.GPGPU;

    private readonly _runners = new Set<GpgpuRunner>();

    /**
     * 注册独立 Runner（与场景无关；由 Pass 生命周期管理引用，不负责销毁）。
     * @param runner 待注册的 Runner
     * @returns 自身，支持链式调用
     */
    public addRunner(runner: GpgpuRunner): this {
        this._runners.add(runner);
        return this;
    }

    /**
     * 注销独立 Runner。
     * @param runner 待注销的 Runner
     * @returns 自身，支持链式调用
     */
    public removeRunner(runner: GpgpuRunner): this {
        this._runners.delete(runner);
        return this;
    }

    /** 已注册的独立 Runner 集合（只读）。 */
    public get runners(): ReadonlySet<GpgpuRunner> {
        return this._runners;
    }

    /**
     * 收集并提交本帧的 GPGPU 作业：遍历场景 `GpgpuComputeComponent` 与已注册 Runner，
     * 把作业入队到命令队列（真正的 compute 编码由 `submit()` 统一完成）。
     * @param _renderer 渲染器（本 Pass 未直接使用）
     * @param viewport 目标视口
     */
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

    /** 清空已注册的 Runner（不销毁 Runner 本身）。 */
    public destroy(): void {
        this._runners.clear();
    }
}
