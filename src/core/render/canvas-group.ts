import { Nullable } from '../../util/nullable';
import { UUIDGenerator } from '../../util/uuid';
import { Renderer } from '../renderer';
import { RenderTarget } from '../render-target';
import { Viewport } from '../viewport';
import { COLOR_SPACE } from '../../color/color-space';
import { GroupPresenter } from './group-presenter';
import { MultiviewPlan } from './multiview-plan';
import { estimateTextureBytes } from './texture-bytes';

/** 复用共享的显存估算实现（见 `core/render/texture-bytes.ts`）。 */
export { estimateTextureBytes } from './texture-bytes';

/** 共享目标的显存估算结果。 */
export interface SharedTargetMemory {
    /** 颜色附件（含 MSAA 副本）。 */
    colorBytes: number;
    /** 深度附件（含 MSAA 副本）。 */
    depthBytes: number;
    /** 合计。 */
    totalBytes: number;
}

/** 组级生命周期诊断快照（契约 C1 / Phase 6–7）。 */
export interface CanvasGroupStatus {
    /** 组 id（诊断/日志用；未共享时仍存在）。 */
    id: string;
    /** 当前是否持有共享场景目标。 */
    shared: boolean;
    /** 共享目标格式；未共享为 null。 */
    format: string | null;
    /** 共享目标宽度；未共享为 0。 */
    width: number;
    height: number;
    /** 共享目标采样数；未共享为 0。 */
    sampleCount: number;
    /** 共享目标创建/重建次数（每次 create 或尺寸变化 +1）。 */
    revision: number;
    /** 当前共享参与者数量。 */
    participantCount: number;
    /** 共享目标显存估算（字节）。 */
    memory: SharedTargetMemory;
}

/**
 * Canvas 级资源组（契约 C1 / Phase 6）。
 *
 * 把「共享 HDR 场景目标的创建 / resize / 释放」从 `Engine` 内联逻辑收敛为
 * 一个显式的组对象，统一负责：
 *
 * - 共享颜色 + 共享深度目标的**所有权**（视口只持有引用）；
 * - 共享目标重建后的**首帧深度初始化**标记；
 * - 组级最终输出的执行者（`GroupPresenter`）；
 * - 生命周期：`sync` / `release` / `detach` / `destroy`；
 * - 诊断快照：`status()`。
 *
 * 目前 `Engine` 只持有**一个** `CanvasGroup`（单 Canvas）。
 * 多 Canvas 时按 Canvas 各建一个即可，契约无需改动。
 */
export class CanvasGroup {
    /** 组 id（诊断 / 日志）。 */
    public readonly id = UUIDGenerator.generate();
    private _sharedTarget: Nullable<RenderTarget> = null;
    private _revision = 0;
    private readonly _presenter = new GroupPresenter();
    private _participantIds: readonly string[] = [];
    /** 创建共享目标时的深度开关（显存估算用） */
    private _depthEnabled = true;

    /** 组级最终输出执行者。 */
    public get presenter(): GroupPresenter {
        return this._presenter;
    }

    /** 当前共享目标引用（只读；用于诊断/测试）。 */
    public get sharedTarget(): Nullable<RenderTarget> {
        return this._sharedTarget;
    }

    /** 共享目标创建/重建次数。 */
    public get revision(): number {
        return this._revision;
    }

    /** 生命周期诊断快照。 */
    public status(): CanvasGroupStatus {
        const target = this._sharedTarget;
        return {
            id: this.id,
            shared: !!target,
            format: target?.format ?? null,
            width: target?.width ?? 0,
            height: target?.height ?? 0,
            sampleCount: target?.sampleCount ?? 0,
            revision: this._revision,
            participantCount: this._participantIds.length,
            memory: target ? this._estimateMemory(target) : { colorBytes: 0, depthBytes: 0, totalBytes: 0 },
        };
    }

    /** 共享目标显存估算（颜色 + 深度，均按采样数放大）。 */
    private _estimateMemory(target: RenderTarget): SharedTargetMemory {
        const colorBytes = estimateTextureBytes(
            target.format,
            target.width,
            target.height,
            target.sampleCount
        );
        const depthBytes = this._depthEnabled
            ? estimateTextureBytes(
                'depth24plus-stencil8',
                target.width,
                target.height,
                target.sampleCount
            )
            : 0;
        return { colorBytes, depthBytes, totalBytes: colorBytes + depthBytes };
    }

    /**
     * 依据计划同步共享目标与视口引用。
     *
     * - `plan.shared` 为 false：释放共享目标并清除所有视口引用；
     * - 目标不存在或尺寸变化：创建 / resize，并标记「首帧需要初始化深度」；
     * - 创建失败：释放并返回 false，由调用方决定如何记录回退原因。
     *
     * @returns 是否真正持有共享目标
     */
    public sync(
        renderer: Renderer,
        plan: MultiviewPlan,
        viewports: readonly Viewport[]
    ): boolean {
        if (!plan.shared) {
            this.release(viewports);
            return false;
        }
        this._participantIds = plan.participantIds;

        try {
            const existing = this._sharedTarget;
            if (!existing) {
                this._depthEnabled = renderer.depthEnabled;
                this._sharedTarget = renderer.createRenderTarget({
                    width: plan.targetWidth,
                    height: plan.targetHeight,
                    format: plan.hdrFormat as GPUTextureFormat,
                    colorSpace: COLOR_SPACE.LINEAR_SRGB,
                    depthEnabled: renderer.depthEnabled,
                    sampleCount: renderer.hdrSampleCount,
                });
                this._revision++;
                // 新目标的颜色/深度都是未定义内容，首帧需要初始化
                renderer.markSharedSceneTargetRebuilt();
            } else if (existing.width !== plan.targetWidth
                || existing.height !== plan.targetHeight) {
                existing.resize(plan.targetWidth, plan.targetHeight);
                this._revision++;
                renderer.markSharedSceneTargetRebuilt();
            }
        } catch (error) {
            console.warn('[CanvasGroup] 共享 HDR 目标创建失败，回退每视口私有目标', error);
            this.release(viewports);
            return false;
        }

        const participants = new Set(plan.participantIds);
        for (const viewport of viewports) {
            const isParticipant = participants.has(viewport.id);
            viewport.assignSharedSceneTarget(
                isParticipant ? this._sharedTarget : null,
                viewport.id === plan.presentOwnerId
            );
            // 共享组内所有参与者都让出最终输出，由 GroupPresenter 统一执行
            viewport.setGroupPresented(isParticipant);
        }
        return true;
    }

    /**
     * 释放共享目标并清除视口引用。
     *
     * `viewports` 省略时只释放 GPU 资源（用于销毁阶段）。
     */
    public release(viewports: readonly Viewport[] = []): void {
        for (const viewport of viewports) {
            this.detach(viewport);
        }
        this._sharedTarget?.destroy();
        this._sharedTarget = null;
        this._participantIds = [];
    }

    /** 解除单个视口的共享引用（视口被移除/销毁前调用）。 */
    public detach(viewport: Viewport): void {
        viewport.assignSharedSceneTarget(null, false);
        viewport.setGroupPresented(false);
    }

    /** 释放全部资源（共享目标 + Presenter 的 GPU 资源）。 */
    public destroy(): void {
        this.release();
        this._presenter.destroy();
        this._revision = 0;
    }
}
