import { ATTACHMENT_LOAD_OP, PASS_PRIORITY, RENDER_COMMAND_TYPE } from '../../constant';
import { Nullable } from '../../util/nullable';
import { RenderTarget } from '../render-target';
import type { Renderer } from '../renderer';
import type { Viewport } from '../viewport';
import type { RenderCommandQueue } from '../render/render-command-queue';
import {
    RGAliasPlan,
    RGAliasSlot,
} from './frame-graph-memory';
import { UniformSlot } from '../render/uniform-arena';
import {
    RGAttachmentOps,
    RGCompileResult,
    RGPassPlan,
    RGPostCamera,
} from './frame-graph-types';

/**
 * 职责边界（与 ADR §七 / §八 一致）：
 * - **只录制**：把每个 Pass 的全屏绘制写入调用方传入的 `RenderCommandQueue`，
 *   **不 `submit`**，从而不改变 `GroupPresenter` 的输出时机与清屏令牌；
 * - **不接管 external 资源**：`scene.color` / `backbuffer` 等的视图由调用方注入，
 *   `loadOp` 仍由既有 `ClearPass` / `OutputPass` 决定；
 * - 瞬态资源由 `RGTransientResources` 按别名规划提供。
 */

/**
 * 单个 Pass 的执行上下文（由执行器在录制时提供）。
 * @group 帧图
 */
export interface RGPassIO {
    readonly passName: string;
    /**
     * 本帧的 uniform 底层 buffer（`UniformArena` 提供）。
     *
     * 供 `PostPassUniforms.bind(views, uniformBuffer, slot)` 使用。
     */
    readonly uniformBuffer: GPUBuffer;
    /** 取资源视图（external 或 transient）。 */
    view(name: string): GPUTextureView;
    /** 取资源尺寸（做半分辨率等推导用）。 */
    size(name: string): { width: number; height: number };
    /** 取资源格式（用于 pipeline 缓存）。 */
    format(name: string): GPUTextureFormat;
    /** 编译期推导的附件 ops（external 时为 `derived:false`）。 */
    ops(name: string): RGAttachmentOps | undefined;
    /**
     * 本帧相机参数（S0）。
     *
     * 由调用方（`PostChainPass`）从 viewport 解析；解析不到时为 `undefined`，
     * effect 应保留自己的 override 或降级（不要直接拿默认值硬算）。
     */
    readonly camera?: RGPostCamera;
    /**
     * 申请一个专属 uniform 槽位（契约 C-U1：一 Pass 一槽位）。
     *
     * 返回的 `data` 是 CPU 暂存视图，`offset` 直接作为 dynamic offset 传入 `draw`。
     */
    uniforms(floatCount?: number): UniformSlot;
    /**
     * 全屏绘制到 `target`。
     *
     * 复用现有 `POST_BLIT` 编码路径；`loadOp` 取自编译结果，
     * `clearValue` 默认全透明黑；`dynamicOffsets` 透传给 `setBindGroup`
     */
    draw(
        target: string,
        pipeline: GPURenderPipeline,
        bindGroup: GPUBindGroup,
        options?: { source?: string; clearValue?: GPUColor; dynamicOffsets?: number[] }
    ): void;
}

/**
 * Pass 实现（声明式 Pass 的运行时部分）。
 * @group 帧图
 */
export interface RGPassExecutor {
    execute(io: RGPassIO): void;
}

/**
 * 帧图执行选项。
 * @group 帧图
 */
export interface RGExecuteOptions {
    /** 目标命令队列（必须是当前视口的队列）。 */
    queue: RenderCommandQueue;
    /** 所属视口（`POST_BLIT` 命令需要）。 */
    viewport: Viewport;
    /** 编译结果。 */
    result: RGCompileResult;
    /** external 资源视图（`scene.color` / `backbuffer` / 用户 RT 等）。 */
    externalViews: Record<string, GPUTextureView>;
    /** 瞬态资源（由 `RGTransientResources` 提供）。 */
    transients: RGTransientResources;
    /** Pass 实现表；缺失的 Pass 会被跳过并记录。 */
    passes: Record<string, RGPassExecutor>;
    /** 每个 Pass 录制完成回调（CPU 侧计时）。 */
    onPassRecorded?: (name: string, cpuMs: number) => void;
    /** 本帧的 uniform arena（`io.uniforms()` 从这里分配槽位）。 */
    uniformArena?: {
        alloc(floatCount?: number): UniformSlot;
    };
    /** arena 的底层 buffer（`io.uniformBuffer`）。 */
    uniformBuffer?: GPUBuffer;
    /** 可选的 GPU 计时器（`timestamp-query`）；不可用时自动忽略。 */
    timer?: {
        available: boolean;
        writesFor(slot: number): GPURenderPassTimestampWrites | undefined;
        /** 本帧占用的槽位数（由执行器写入）。 */
        usedSlots?: number;
    };
    /**
     * 本帧相机参数（S0），经 `RGPassIO.camera` 下发。
     *
     * 解析不到时留空 —— effect 自行决定降级（如 SSAO 直接不产出 AO）。
     */
    camera?: RGPostCamera;
}

/**
 * 执行结果（诊断）。
 * @group 帧图
 */
export interface RGExecuteResult {
    /** 实际录制的 Pass（按执行顺序）。 */
    executed: string[];
    /** 因缺少实现而跳过的 Pass。 */
    skipped: string[];
}

/**
 * 每个槽位对应的物理纹理提供者。
 * @group 帧图
 */
export interface RGTransientTexture {
    readonly slot: RGAliasSlot;
    /** 纹理视图（作为渲染附件写入 / 作为纹理读取）。 */
    view(): GPUTextureView;
    destroy(): void;
}

/**
 * 瞬态资源集合：按别名规划持有物理纹理，并按逻辑名解析视图。
 * @group 帧图
 */
export class RGTransientResources {
    private readonly _plan: RGAliasPlan;
    private readonly _textures: RGTransientTexture[] = [];
    private _destroyed = false;

    constructor(plan: RGAliasPlan, createTexture: (slot: RGAliasSlot) => RGTransientTexture) {
        this._plan = plan;
        for (const slot of plan.slots) {
            // 零尺寸槽位不创建纹理（viewport 尚未就绪等）
            if (slot.width <= 0 || slot.height <= 0) continue;
            this._textures.push(createTexture(slot));
        }
    }

    public get plan(): RGAliasPlan {
        return this._plan;
    }

    /** 已创建的物理纹理数量。 */
    public get textureCount(): number {
        return this._textures.length;
    }

    /** 实际占用的物理字节。 */
    public get physicalBytes(): number {
        return this._textures.reduce((sum, texture) => sum + texture.slot.bytes, 0);
    }

    /** 逻辑资源 → 物理视图。 */
    public viewOf(name: string): GPUTextureView {
        const slotId = this._plan.slotOf.get(name);
        if (slotId === undefined) {
            throw new Error(`[FrameGraph] 资源「${name}」不是瞬态资源（无法通过别名池解析）`);
        }
        const texture = this._textures.find(t => t.slot.id === slotId);
        if (!texture) {
            throw new Error(
                `[FrameGraph] 资源「${name}」的槽位 ${slotId} 未创建纹理（尺寸可能为 0）`
            );
        }
        return texture.view();
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        for (const texture of this._textures) texture.destroy();
        this._textures.length = 0;
    }
}

/**
 * 用 {@link RenderTarget} 创建瞬态物理纹理（单采样、无深度）。
 * @param renderer 渲染器（用于创建离屏 RenderTarget）
 * @param plan 别名规划
 * @returns 瞬态资源集合
 * @group 帧图
 */
export function createRenderTargetTransients(
    renderer: Renderer,
    plan: RGAliasPlan
): RGTransientResources {
    return new RGTransientResources(plan, slot => {
        const target: Nullable<RenderTarget> = renderer.createRenderTarget({
            width: slot.width,
            height: slot.height,
            format: slot.format as GPUTextureFormat,
            colorSpace: undefined,
            depthEnabled: false,
            sampleCount: slot.sampleCount,
        });
        return {
            slot,
            view: () => target!.texture.getView(),
            destroy: () => target!.destroy(),
        };
    });
}

/** 默认清屏色（全透明黑）。 */
const DEFAULT_CLEAR_VALUE: GPUColor = { r: 0, g: 0, b: 0, a: 0 };

/**
 * 按编译结果执行 Frame Graph。
 *
 * @remarks
 * 纯录制：所有命令进入 `options.queue`，由调用方（视口循环）统一 `submit`；
 * 缺失实现的 Pass 会被跳过并记录。
 * @param options 执行选项（队列 / 视口 / 编译结果 / 外部视图 / 瞬态 / arena 等）
 * @returns 实际录制与跳过的 Pass 名单
 * @group 帧图
 */
export function executeFrameGraph(options: RGExecuteOptions): RGExecuteResult {
    const { queue, viewport, result, externalViews, transients, passes, onPassRecorded, timer } = options;
    const executed: string[] = [];
    const skipped: string[] = [];
    let slot = 0;

    const sizeOf = new Map(result.resources.map(r => [r.name, r] as const));

    const resolveView = (name: string): GPUTextureView => {
        const external = externalViews[name];
        if (external) return external;
        return transients.viewOf(name);
    };

    for (const plan of result.passes) {
        const impl = passes[plan.name];
        if (!impl) {
            skipped.push(plan.name);
            continue;
        }

        const io: RGPassIO = {
            passName: plan.name,
            uniformBuffer: options.uniformBuffer as GPUBuffer,
            // S0：相机参数（解析不到时 undefined，由 effect 降级）
            camera: options.camera,
            view: resolveView,
            uniforms: (floatCount?: number) => {
                if (!options.uniformArena) {
                    throw new Error('[FrameGraph] 未提供 uniformArena，effect 不能申请 uniform 槽位');
                }
                return options.uniformArena.alloc(floatCount);
            },
            size: (name: string) => {
                const info = sizeOf.get(name);
                if (!info) throw new Error(`[FrameGraph] 未知资源「${name}」`);
                return { width: info.width, height: info.height };
            },
            format: (name: string) => {
                const info = sizeOf.get(name);
                if (!info) throw new Error(`[FrameGraph] 未知资源「${name}」`);
                return info.desc.format as GPUTextureFormat;
            },
            ops: (name: string) => plan.ops[name],
            draw: (target, pipeline, bindGroup, drawOptions) => {
                const attachment = plan.ops[target];
                const timestampWrites = timer?.available
                    ? timer.writesFor(slot)
                    : undefined;
                enqueueFullscreenBlit({
                    queue,
                    viewport,
                    plan,
                    target,
                    pipeline,
                    bindGroup,
                    source: drawOptions?.source,
                    loadOp: attachment?.loadOp ?? ATTACHMENT_LOAD_OP.CLEAR,
                    clearValue: drawOptions?.clearValue ?? DEFAULT_CLEAR_VALUE,
                    resolveView,
                    timestampWrites,
                    dynamicOffsets: drawOptions?.dynamicOffsets,
                });
            },
        };

        const started = typeof performance !== 'undefined' ? performance.now() : 0;
        impl.execute(io);
        if (onPassRecorded) {
            const now = typeof performance !== 'undefined' ? performance.now() : 0;
            onPassRecorded(plan.name, now - started);
        }
        executed.push(plan.name);
        slot++;
    }

    if (timer) timer.usedSlots = slot;

    return { executed, skipped };
}

interface EnqueueBlitOptions {
    queue: RenderCommandQueue;
    viewport: Viewport;
    plan: RGPassPlan;
    target: string;
    pipeline: GPURenderPipeline;
    bindGroup: GPUBindGroup;
    source?: string;
    loadOp: ATTACHMENT_LOAD_OP;
    clearValue: GPUColor;
    resolveView: (name: string) => GPUTextureView;
    timestampWrites?: GPURenderPassTimestampWrites;
    dynamicOffsets?: number[];
}

function enqueueFullscreenBlit(options: EnqueueBlitOptions): void {
    const { queue, viewport, target, pipeline, bindGroup } = options;
    const dstView = options.resolveView(target);
    const srcView = options.source ? options.resolveView(options.source) : dstView;

    queue.enqueueBlit({
        type: RENDER_COMMAND_TYPE.POST_BLIT,
        // 后处理段的优先级；仍由视口的 ClearPass/OutputPass 控制前后边界
        passPriority: PASS_PRIORITY.POST_PROCESS,
        srcView,
        dstView,
        pipeline,
        bindGroup,
        viewport,
        loadOp: options.loadOp,
        clearValue: options.clearValue,
        timestampWrites: options.timestampWrites,
        dynamicOffsets: options.dynamicOffsets,
    });
}

