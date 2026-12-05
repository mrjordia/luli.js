import { PASS_NAME, PASS_PRIORITY, COMPONENT_TYPE } from '../../constant';
import { Nullable } from '../../util/nullable';
import { RenderPass } from './render-pass';
import type { Renderer } from '../renderer';
import type { Viewport } from '../viewport';
import type { RenderTarget } from '../render-target';
import type { AbstractCameraComponent } from '../../camera/abstract-camera-component';
import { PerspectiveCameraComponent } from '../../camera/perspective-camera-component';
import {
    RGChainBuildResult,
    RGPostEffect,
    buildPostChain,
} from '../frame-graph/frame-graph-chain';
import { RGAliasPlan, planAliases } from '../frame-graph/frame-graph-memory';
import {
    RGPassExecutor,
    RGPassIO,
    RGTransientResources,
    createRenderTargetTransients,
    executeFrameGraph,
} from '../frame-graph/frame-graph-executor';
import { compileFrameGraph } from '../frame-graph/frame-graph-compiler';
import { RGCompileResult, RGPassDesc } from '../frame-graph/frame-graph-types';
import { GpuPassTimer } from '../frame-graph/gpu-pass-timer';
import {
    FrameGraphStatsSnapshot,
    buildFrameGraphStats,
    emptyFrameGraphStats,
} from '../frame-graph/frame-graph-stats';
import { getGPUDevice } from '../gpu-device-provider';
import { PostDepthResources } from '../../effect/post-depth-resources';

/** 链输入资源名（场景颜色）。 */
export const POST_CHAIN_INPUT = 'scene.color';
/** 链可选输入资源名（场景深度）。 */
export const POST_CHAIN_DEPTH = 'scene.depth';
/**
 * MSAA 深度的**原始**外部资源名（S4）。
 *
 * 多采样深度只能用 `textureLoad`，无法直接喂给 `texture_depth_2d`；
 * 因此当视口是 MSAA 时，链会先跑一个 `depth-resolve` 前置 Pass，
 * 把 {@link POST_CHAIN_DEPTH}（逻辑名，`r32float` transient）填好，
 * effect 侧完全不需要感知 MSAA。
 */
export const POST_CHAIN_DEPTH_MSAA = 'scene.depth.msaa';
/** 单采样深度的外部资源名（S4：也会被 `depth-copy` 归一化成 `r32float`）。 */
export const POST_CHAIN_DEPTH_SINGLE = 'scene.depth.single';
/** 深度解析结果格式（S4）。 */
export const POST_CHAIN_DEPTH_FORMAT = 'r32float';

/**
 * 从视口解析后处理所需的相机参数（ADR-0002 §24 / S0）。
 *
 * - 只支持透视相机：正交相机的 NDC→视空间映射不同，交给 effect 自行降级；
 * - 相机实体缺少 `CAMERA` 组件、或 `aspect` 非法时返回 `undefined`。
 */
export function resolvePostCamera(
    viewport: Viewport
): { near: number; far: number; tanHalfFov: number; aspect: number } | undefined {
    const entity = viewport.camera;
    if (!entity) return undefined;
    const component = entity.getComponent<AbstractCameraComponent>(COMPONENT_TYPE.CAMERA);
    if (!component || !(component instanceof PerspectiveCameraComponent)) return undefined;

    const aspect = component.aspect;
    if (!(aspect > 0) || !Number.isFinite(aspect)) return undefined;
    const near = component.near;
    const far = component.far;
    if (!(near > 0) || !(far > near)) return undefined;

    return {
        near,
        far,
        tanHalfFov: Math.tan(component.fov * 0.5),
        aspect,
    };
}

/**
 * 统一后处理链 Pass（ADR-0002 Phase 3）。
 *
 * 与旧 `PostProcessPass` 的关系：
 * - 复用同一 `PASS_NAME.POST_PROCESS` / `PASS_PRIORITY.POST_PROCESS`，
 *   因此 `OutputPass` 能通过 `getResultView()` 取到结果，且 `addPass` 同优先级可替换；
 * - 内部改为「声明 → 编译 → 别名 → 执行」，不再手写每个 Pass 的 RT/绑定。
 *
 * 契约遵守：只录制（不 `submit`）、不接管 external 清屏（ADR §七）。
 */
export class PostChainPass extends RenderPass {
    public readonly name = PASS_NAME.POST_PROCESS;
    public readonly priority = PASS_PRIORITY.POST_PROCESS;

    private readonly _effects: RGPostEffect[] = [];

    private _build: Nullable<RGChainBuildResult> = null;
    private _result: Nullable<RGCompileResult> = null;
    private _aliasPlan: Nullable<RGAliasPlan> = null;
    private _transients: Nullable<RGTransientResources> = null;
    private _executors: Record<string, RGPassExecutor> | null = null;
    private _finalView: GPUTextureView | null = null;
    private _key: string | null = null;
    /** 场景深度的可采样视图（MSAA 时为 null）。 */
    private _depthView: GPUTextureView | null = null;
    private _depthFormat: string | null = null;
    /** MSAA 深度解析（S4）：非空时链首会插入 `depth-resolve` 前置 Pass。 */
    private _depthResolve: { sampleCount: number } | null = null;
    /** 深度解析 Pass 的 pipeline/bind group 资源（按格式缓存）。 */
    private readonly _depthResolveResources = new PostDepthResources(
        'post/depth-resolve',
        0,
        { multisampledDepth: true }
    );
    /** 单采样深度的归一化 Pass 资源（S4）。 */
    private readonly _depthCopyResources = new PostDepthResources('post/depth-copy');
    /** MSAA 深度视图（`texture_depth_multisampled_2d`）。 */
    private _depthMsaaView: GPUTextureView | null = null;

    /** 上一帧执行诊断（Phase 4 统计消费）。 */
    public lastExecuted: string[] = [];
    public lastSkipped: string[] = [];

    /** GPU 计时器（`timestamp-query` 不可用时为 null）。 */
    private _timer: GpuPassTimer | null = null;
    /** 上一帧的 Pass 顺序与槽位数（用于把时间戳映射回名字）。 */
    private _prevPassNames: string[] = [];
    private _prevSlots = 0;
    /** 上一帧拿到的 GPU 毫秒（按槽位）。 */
    private _prevGpuMs: Float32Array | null = null;
    /** 最近一次统计快照。 */
    private _stats: FrameGraphStatsSnapshot = emptyFrameGraphStats();
    /** 本帧 CPU 录制耗时。 */
    private _cpuTimes = new Map<string, number>();
    /** 本地帧计数（渲染统计用）。 */
    private _frameId = 0;

    /** 添加后处理效果（按添加顺序执行）。 */
    public addEffect(effect: RGPostEffect): this {
        this._effects.push(effect);
        this._key = null;
        return this;
    }

    public get effects(): ReadonlyArray<RGPostEffect> {
        return this._effects;
    }

    /** 编译结果（诊断用）。 */
    public get compileResult(): Nullable<RGCompileResult> {
        return this._result;
    }

    /** 别名规划（诊断用）。 */
    public get aliasPlan(): Nullable<RGAliasPlan> {
        return this._aliasPlan;
    }

    /** 链的最终颜色视图；无有效效果时为 null。 */
    public getResultView(): GPUTextureView | null {
        return this._finalView;
    }

    public prepare(renderer: Renderer, viewport: Viewport): void {
        const colorTarget = viewport.colorTarget;
        if (!colorTarget) {
            this._releaseChain();
            return;
        }
        const width = colorTarget.width;
        const height = colorTarget.height;
        const key = this._buildKey(width, height, colorTarget.format);
        if (key !== this._key) {
            this._rebuild(renderer, width, height, colorTarget.format, colorTarget, key);
        } else {
            // 深度视图可能随目标重建而变化，每帧刷新引用
            this._refreshDepth(colorTarget);
        }
    }

    public render(renderer: Renderer, viewport: Viewport): void {
        const colorTarget = viewport.colorTarget;
        if (!colorTarget || !this._result || !this._transients || !this._executors) {
            this._finalView = null;
            this.lastExecuted = [];
            this.lastSkipped = [];
            return;
        }

        // 上一帧的 GPU 时间（滞后 1–2 帧，见 GpuPassTimer 说明）
        this._pollGpuTimings();

        this._cpuTimes.clear();
        const arena = renderer.uniformArena;

        // external 视图：单采样深度直接注入；MSAA 时注入多采样源（S4）
        const externalViews: Record<string, GPUTextureView> = {
            [POST_CHAIN_INPUT]: colorTarget.texture.getView(),
        };
        if (this._depthResolve) {
            // S4：深度统一归一化成 `r32float`，来源按是否 MSAA 区分
            const sampleCount = this._depthResolve.sampleCount;
            const sourceName = sampleCount > 1 ? POST_CHAIN_DEPTH_MSAA : POST_CHAIN_DEPTH_SINGLE;
            const sourceView = sampleCount > 1 ? this._depthMsaaView : this._depthView;
            if (sourceView) externalViews[sourceName] = sourceView;
        }

        const outcome = executeFrameGraph({
            queue: viewport.commandQueue,
            viewport,
            result: this._result,
            externalViews,
            transients: this._transients,
            passes: this._executors,
            uniformArena: arena,
            uniformBuffer: renderer.uniformBuffer,
            // S0：相机参数自动注入（effect 不再依赖调用方手动同步）
            camera: resolvePostCamera(viewport),
            timer: this._timer
                ? {
                    available: this._timer.available,
                    writesFor: slot => this._timer!.writesFor(slot) as any,
                }
                : undefined,
            onPassRecorded: (name, cpuMs) => {
                this._cpuTimes.set(name, cpuMs);
            },
        });

        this.lastExecuted = outcome.executed;
        this.lastSkipped = outcome.skipped;
        this._finalView = this._resolveFinalView();

        // 记录本帧槽位供下一帧回读
        this._prevPassNames = [...outcome.executed];
        this._prevSlots = Math.min(outcome.executed.length, this._timer?.maxPasses ?? 0);

        this._stats = buildFrameGraphStats({
            frameId: ++this._frameId,
            result: this._result,
            alias: this._aliasPlan ?? null,
            executed: outcome.executed,
            skipped: outcome.skipped,
            gpuMs: this._gpuMsByName(),
            cpuMs: this._cpuTimes,
            // Phase C6：uniform arena 使用量
            uniformArena: arena.stats,
        });
    }

    /** 最近一次统计快照（`engine.frameGraphStats` 消费）。 */
    public get stats(): FrameGraphStatsSnapshot {
        return this._stats;
    }

    private _pollGpuTimings(): void {
        const timer = this._timer;
        if (!timer || !timer.available) return;
        // 回读上一帧写入的时间戳（自己提交一个微型编码器）
        timer.resolvePrevious(this._prevSlots);
        this._prevGpuMs = timer.latest;
    }

    private _gpuMsByName(): ReadonlyMap<string, number> | undefined {
        const ms = this._prevGpuMs;
        if (!ms || this._prevPassNames.length === 0) return undefined;
        const map = new Map<string, number>();
        const count = Math.min(ms.length, this._prevPassNames.length);
        for (let i = 0; i < count; i++) {
            map.set(this._prevPassNames[i], ms[i]);
        }
        return map;
    }

    public destroy(): void {
        this._releaseChain();
        this._depthResolveResources.destroy();
        this._timer?.destroy();
        this._timer = null;
        this._stats = emptyFrameGraphStats();
        for (const effect of this._effects) effect.destroy?.();
    }

    private _refreshDepth(colorTarget: RenderTarget): void {
        // 单采样深度：直接作为 `texture_depth_2d` 采样（最快路径）。
        //
        // 采样必须用 `depthTextureView`（`aspect: 'depth-only'`）：
        // 组合格式的 `aspect: 'all'` 视图含 Depth+Stencil 两个平面，
        // 绑到 `sampleType: 'depth'` 会被 WebGPU 拒绝（ADR §21）。
        const samplable = colorTarget.depthEnabled
            && colorTarget.depthSampleable;

        // 单采样深度：`depth-copy` 归一化成 `r32float`（S4）
        if (samplable && colorTarget.sampleCount === 1 && colorTarget.depthTextureView) {
            this._depthView = colorTarget.depthTextureView;
            this._depthFormat = colorTarget.depthStencilFormat ?? null;
            this._depthResolve = { sampleCount: 1 };
            this._depthMsaaView = null;
            return;
        }

        // MSAA 深度：不能直接采样，改为链首插入 `depth-resolve`（S4）。
        // resolve 后写入 `POST_CHAIN_DEPTH`（`r32float`），effect 侧无感知。
        const msaa = samplable
            && colorTarget.sampleCount > 1
            && !!colorTarget.depthMultisampledView;

        if (msaa) {
            this._depthMsaaView = colorTarget.depthMultisampledView;
            this._depthView = null;
            this._depthFormat = colorTarget.depthStencilFormat ?? null;
            this._depthResolve = { sampleCount: colorTarget.sampleCount };
            return;
        }

        this._depthView = null;
        this._depthFormat = null;
        this._depthResolve = null;
        this._depthMsaaView = null;
    }

    /**
     * 录制深度归一化（S4）。
     *
     * - `sampleCount > 1`：`post/depth-resolve`（多采样 → `r32float`，取最近样本）
     * - `sampleCount === 1`：`post/depth-copy`（深度纹理 → `r32float`）
     *
     * 两种情况都写入逻辑名 `POST_CHAIN_DEPTH`，于是 effect 只面对一种深度表示。
     */
    private _runDepthResolve(io: RGPassIO): void {
        const resolve = this._depthResolve;
        if (!resolve) return;
        const multisampled = resolve.sampleCount > 1;
        const resources = multisampled ? this._depthResolveResources : this._depthCopyResources;
        const source = multisampled ? POST_CHAIN_DEPTH_MSAA : POST_CHAIN_DEPTH_SINGLE;

        const format = io.format(POST_CHAIN_DEPTH);
        const target = io.size(POST_CHAIN_DEPTH);
        resources.prepare(format);

        const slot = io.uniforms();
        slot.data[0] = target.width;
        slot.data[1] = target.height;
        slot.data[4] = resolve.sampleCount;

        const bound = resources.bind(io.view(source), [], io.uniformBuffer, slot);
        io.draw(POST_CHAIN_DEPTH, resources.pipeline(format), bound.bindGroup, {
            source,
            dynamicOffsets: bound.dynamicOffsets,
        });
    }

    private _resolveFinalView(): GPUTextureView | null {
        const build = this._build;
        if (!build) return null;
        if (build.finalResource === POST_CHAIN_INPUT) return null;
        try {
            return this._transients?.viewOf(build.finalResource) ?? null;
        } catch {
            return null;
        }
    }

    private _buildKey(width: number, height: number, format: string): string {
        const parts = this._effects.map(effect => {
            const resourceKey = effect.resourceKey ? effect.resourceKey() : '';
            return `${effect.name}:${effect.enabled ? 1 : 0}:${resourceKey}`;
        });
        // S4：深度模式参与 key（single / msaaN / none），否则 MSAA 变化时不会重建
        const depthKey = this._depthResolve
            ? (this._depthResolve.sampleCount > 1
                ? `depth:msaa${this._depthResolve.sampleCount}`
                : 'depth:single')
            : 'depth:none';
        return `${width}x${height}|${format}|${depthKey}|${parts.join(',')}`;
    }

    private _rebuild(
        renderer: Renderer,
        width: number,
        height: number,
        format: string,
        colorTarget: RenderTarget,
        key: string
    ): void {
        this._key = key;
        this._releaseChain();
        this._refreshDepth(colorTarget);

        const build = buildPostChain({
            input: POST_CHAIN_INPUT,
            inputFormat: format,
            width,
            height,
            effects: this._effects,
            externalResources: [{
                // S4：深度统一归一化成 `r32float`（`scene.depth`），
                // 原始来源按是否 MSAA 区分（`scene.depth.single` / `scene.depth.msaa`）
                name: this._depthResolve
                    ? (this._depthResolve.sampleCount > 1 ? POST_CHAIN_DEPTH_MSAA : POST_CHAIN_DEPTH_SINGLE)
                    : POST_CHAIN_DEPTH,
                // 深度格式仅用于字节估算（(w×h×4)），不影响尺寸
                format: colorTarget.depthStencilFormat ?? 'depth24plus-stencil8',
                scale: 1,
                sampleCount: colorTarget.sampleCount,
            }],
            // S4：深度归一化 —— 前置 Pass + 瞬态 `r32float` 输出
            preResources: this._depthResolve
                ? [{ name: POST_CHAIN_DEPTH, format: POST_CHAIN_DEPTH_FORMAT, scale: 1 }]
                : undefined,
            prepasses: this._depthResolve
                ? [{
                    name: 'post.depthResolve',
                    reads: [this._depthResolve.sampleCount > 1 ? POST_CHAIN_DEPTH_MSAA : POST_CHAIN_DEPTH_SINGLE],
                    writes: [POST_CHAIN_DEPTH],
                    execute: (io: RGPassIO) => this._runDepthResolve(io),
                }]
                : undefined,
            unavailableInputs: this._depthResolve ? [] : [POST_CHAIN_DEPTH],
        });
        this._build = build;

        if (build.resources.length <= 1 || build.passes.length === 0) {
            // 无有效效果：不创建资源，`getResultView()` 返回 null（OutputPass 回退到场景色）
            return;
        }

        const passes: RGPassDesc[] = build.passes.map(desc => ({
            name: desc.name,
            reads: desc.reads,
            writes: desc.writes,
            after: desc.after,
        }));

        const result = compileFrameGraph({
            width,
            height,
            resources: build.resources,
            passes,
            outputs: [build.finalResource],
        });

        const executors: Record<string, RGPassExecutor> = {};
        for (const desc of build.passes) {
            executors[desc.name] = { execute: desc.execute };
        }

        this._result = result;
        this._aliasPlan = planAliases(result);
        this._transients = createRenderTargetTransients(renderer, this._aliasPlan);
        this._executors = executors;

        // GPU 计时器：懒创建一次（`timestamp-query` 不可用时内部降级）
        if (!this._timer) {
            try {
                this._timer = new GpuPassTimer(getGPUDevice(), 64);
            } catch {
                this._timer = null;
            }
        }
    }

    private _releaseChain(): void {
        this._transients?.destroy();
        this._transients = null;
        this._result = null;
        this._build = null;
        this._aliasPlan = null;
        this._executors = null;
        this._finalView = null;
    }
}
