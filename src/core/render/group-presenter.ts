import { Nullable } from '../../util/nullable';
import { Renderer } from '../renderer';
import { Viewport } from '../viewport';
import { OutputPass } from '../pass/output-pass';
import { RenderCommandQueue } from './render-command-queue';
import { MultiviewPlan } from './multiview-plan';

/**
 * 组级 Presenter（Multiview Phase 2）。
 *
 * 把「共享 HDR 组的最终输出」从视口的 Pass 管线中拿出来，改由组统一执行：
 *
 * - 不再是某个视口 `OutputPass` 的副作用；
 * - 自带独立命令队列与 `OutputPass` 实例，不受视口 Pass 列表增删/重排影响；
 * - 由 `Engine` 在组内**最后一个参与者**提交之后调用，
 *   保证绘制顺序与 Phase F 完全一致（其他视口若在其后提交，仍会覆盖在上面）。
 *
 * 承担输出参数的视口由 `plan.presentOwnerId` 指定（组内第一个参与者），
 * 与「执行时机」解耦：`plan.presentAfterViewportId` 决定何时执行。
 */
export class GroupPresenter {
    private _pass: Nullable<OutputPass> = null;
    private _queue: Nullable<RenderCommandQueue> = null;
    /** 队列绑定的视口 id（Presenter 变更时重建队列） */
    private _queueViewportId: string | null = null;
    /** 本帧是否已执行组级输出（由 `beginFrame()` 复位） */
    private _presentedThisFrame = false;

    /** 每帧开始：复位「本帧已输出」标记。 */
    public beginFrame(): void {
        this._presentedThisFrame = false;
    }

    /** 本帧是否已执行组级输出（诊断 / 安全网用）。 */
    public get presentedThisFrame(): boolean {
        return this._presentedThisFrame;
    }

    /**
     * 执行组级最终输出。
     *
     * @returns 是否真正执行了输出
     */
    public present(
        renderer: Renderer,
        plan: MultiviewPlan,
        viewports: readonly Viewport[]
    ): boolean {
        if (!plan.shared) return false;
        const presenterId = plan.presentOwnerId;
        if (!presenterId) return false;

        // 正常路径：使用计划指定的 Presenter 视口；
        // 兜底：若它已被禁用/移除，退化到组内任一启用的参与者，
        // 避免整帧缺失最终输出（黑屏）。
        const viewport = this.findPresenter(plan, viewports);
        if (!viewport) return false;

        const pass = this._ensurePass();
        pass.prepare(renderer, viewport);

        const queue = this._ensureQueue(viewport);
        queue.frameReset();
        pass.renderTo(renderer, viewport, queue);
        queue.submit(renderer);

        this._presentedThisFrame = true;
        return true;
    }

    private findPresenter(
        plan: MultiviewPlan,
        viewports: readonly Viewport[]
    ): Nullable<Viewport> {
        if (plan.presentOwnerId) {
            const exact = viewports.find(v => v.id === plan.presentOwnerId && v.enabled);
            if (exact) return exact;
        }
        for (const id of plan.participantIds) {
            const viewport = viewports.find(v => v.id === id && v.enabled);
            if (viewport) return viewport;
        }
        return null;
    }

    public destroy(): void {
        this._pass?.destroy();
        this._pass = null;
        this._queue = null;
        this._queueViewportId = null;
        this._presentedThisFrame = false;
    }

    private _ensurePass(): OutputPass {
        if (!this._pass) this._pass = new OutputPass();
        return this._pass;
    }

    private _ensureQueue(viewport: Viewport): RenderCommandQueue {
        if (!this._queue || this._queueViewportId !== viewport.id) {
            this._queue = new RenderCommandQueue(viewport);
            this._queueViewportId = viewport.id;
        }
        return this._queue;
    }
}
