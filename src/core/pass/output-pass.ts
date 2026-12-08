import { Renderer } from "../renderer";
import { Viewport } from "../viewport";
import type { RenderCommandQueue } from "../render/render-command-queue";
import { ADDRESS_MODE, ENTRY_POINT, FILTER_MODE, PASS_NAME, PASS_PRIORITY, RENDER_COMMAND_TYPE, TOPOLOGY } from "../../constant";
import { RenderPass } from "./render-pass";
import { ShaderManager } from "../../shader/shader-manager";
import { ResourceManager } from "../resource/resource-manager";
import { GPUBufferResource } from "../resource/gpu-buffer-resource";
import { GPUSamplerResource } from "../resource/gpu-sampler-resource";
import { GPURenderPipelineResource } from "../resource/gpu-render-pipeline-resource";
import { GPUBindGroupLayoutResource } from "../resource/gpu-bind-group-layout-resource";
import { getGPUDevice } from '../gpu-device-provider';
import { ShaderPublic } from "../../shader/shader-public";
import { OUTPUT_UNIFORM_FLOATS, packOutputUniform } from "../../color";
import { COLOR_PIPELINE_MODE } from "../../color/color-management";
import { COLOR_SPACE } from "../../color/color-space";
import { resolveClearColor } from "./clear-pass";

/**
 * 统一最终输出 Pass。
 *
 * - HDR 源：曝光 + tonemap + 可选 sRGB 编码 + dither
 * - LDR 后处理源：仅可选 sRGB 编码 + dither（材质已完成 tonemap）
 * - 目标：Canvas / 用户 RenderTarget
 *
 * 兼容别名：PresentPass / CopyToScreenPass。
 * @group 渲染管
 */
export class OutputPass extends RenderPass {
    /** Pass 名称。 */
    public readonly name: string = PASS_NAME.OUTPUT;
    /** 执行优先级（屏幕拷贝阶段）。 */
    public readonly priority = PASS_PRIORITY.COPY_SCREEN;

    private _bindLayoutRes: GPUBindGroupLayoutResource | null = null;
    private _samplerRes: GPUSamplerResource | null = null;
    private _resolutionBufferRes: GPUBufferResource | null = null;
    private _outputBufferRes: GPUBufferResource | null = null;
    private _pipelines = new Map<GPUTextureFormat, GPURenderPipelineResource>();
    private _resolutionData = new Float32Array(2);
    /** OutputUniform(4) + viewportRect(4) */
    private _outputData = new Float32Array(OUTPUT_UNIFORM_FLOATS + 4);

    /** 默认 BindGroup 索引。 */
    public static readonly BIND_GROUP_DEFAULT = 0;
    /** 源纹理 binding。 */
    public static readonly SRC_TEXTURE_BINDING = 0;
    /** 采样器 binding。 */
    public static readonly SAMPLER_BINDING = 1;
    /** 源分辨率 UBO binding。 */
    public static readonly RESOLUTION_BINDING = 2;
    /** 输出变换 UBO binding。 */
    public static readonly OUTPUT_BINDING = 3;

    private _shaderPublic = new ShaderPublic(
        ['bindGroupDefault', OutputPass.BIND_GROUP_DEFAULT],
        ['srcTextureBinding', OutputPass.SRC_TEXTURE_BINDING],
        ['samplerBinding', OutputPass.SAMPLER_BINDING],
        ['resolutionBinding', OutputPass.RESOLUTION_BINDING]
    );

    /**
     * 准备资源与管线（按目标格式惰性创建）。
     * @param renderer 渲染器
     * @param viewport 目标视口（省略时不预建管线）
     */
    public prepare(renderer: Renderer, viewport?: Viewport): void {
        this.ensureResources();
        if (viewport) {
            const format = this.resolveDestinationFormat(renderer, viewport);
            if (format) this.ensurePipeline(format);
        }
    }

    /**
     * 录制最终输出命令（视口级入口）。
     *
     * @remarks
     * 若该视口已由组级 Presenter 输出、或共享场景目标非 owner，则本 Pass 让出，避免重复输出。
     * @param renderer 渲染器
     * @param viewport 目标视口
     */
    public render(renderer: Renderer, viewport: Viewport): void {
        // 视口自身的 OutputPass 必须让出，否则会与组级输出重复。
        if (viewport.presentedByGroup) return;

        const shared = viewport.usesSharedSceneTarget;
        // 共享场景目标只由 owner 统一输出一次，避免前一个视口的
        // OutputPass 把尚未完成的共享画面提前覆盖到 Canvas。
        if (shared && !viewport.sharedSceneOutputOwner) return;

        this.encodeTo(renderer, viewport, viewport.commandQueue);
    }

    /**
     * 组级输出入口（由 `GroupPresenter` 调用）。
     *
     * 与 `render()` 使用同一套编码逻辑，区别只在于命令写入传入的队列，
     * 从而脱离具体视口的 Pass 管线与执行顺序。
     * @param renderer 渲染器
     * @param viewport 参与者视口（提供源 / 目标与颜色设置）
     * @param queue 目标命令队列
     */
    public renderTo(renderer: Renderer, viewport: Viewport, queue: RenderCommandQueue): void {
        this.encodeTo(renderer, viewport, queue);
    }

    /** 解析源 / 目标视图、矩形与颜色设置，并把最终输出 Blit 命令写入队列。 */
    private encodeTo(renderer: Renderer, viewport: Viewport, queue: RenderCommandQueue): void {
        const shared = viewport.usesSharedSceneTarget;
        const postPass = viewport.passes.find(p => p.name === PASS_NAME.POST_PROCESS) as any;
        const sourceView = shared
            ? viewport.sceneTarget?.texture.getView()
            : (postPass?.getResultView?.() ?? viewport.sceneTarget?.texture.getView());
        if (!sourceView) return;

        const sourceTarget = viewport.colorTarget;
        const sourceWidth = sourceTarget?.width ?? viewport.pixelWidth;
        const sourceHeight = sourceTarget?.height ?? viewport.pixelHeight;
        const applyToneMapping = viewport.effectiveColorManagement.mode === COLOR_PIPELINE_MODE.HDR;

        const destTarget = viewport.outputTarget
            ?? (viewport.hasPostProcess ? null : viewport.renderTarget);
        const destIsCanvas = destTarget === null;
        const destFormat = destTarget?.format ?? renderer.format!;
        const destColorSpace = destTarget?.colorSpace ?? COLOR_SPACE.SRGB;
        const encodeSrgb = destColorSpace === COLOR_SPACE.SRGB;
        const destView = destTarget?.texture.getView() ?? renderer.currentTextureView;
        // 共享场景目标与 Canvas 同尺寸，所有者需要整屏拷贝；
        // 私有目标输出到 Canvas 时使用该视口的绝对矩形。
        const x = shared ? 0 : (destIsCanvas ? viewport.canvasPixelX : 0);
        const y = shared ? 0 : (destIsCanvas ? viewport.canvasPixelY : 0);
        const w = shared ? sourceWidth : (destIsCanvas ? viewport.canvasPixelWidth : destTarget!.width);
        const h = shared ? sourceHeight : (destIsCanvas ? viewport.canvasPixelHeight : destTarget!.height);
        const loadOp: GPULoadOp = destIsCanvas
            ? (renderer.claimCanvasClear() ? 'clear' : 'load')
            : 'clear';
        const clear = resolveClearColor(
            viewport.clearOptions,
            viewport.effectiveColorManagement.mode,
            destColorSpace
        );

        this.ensureResources();
        this.ensurePipeline(destFormat);

        this._resolutionData[0] = sourceWidth;
        this._resolutionData[1] = sourceHeight;
        this._resolutionBufferRes!.write(this._resolutionData, 0);
        const extraFlags = (applyToneMapping ? 2 : 0) | (encodeSrgb ? 4 : 0);
        packOutputUniform(viewport.effectiveColorManagement, this._outputData, extraFlags);
        this._outputData[4] = x;
        this._outputData[5] = y;
        this._outputData[6] = w;
        this._outputData[7] = h;
        this._outputBufferRes!.write(this._outputData, 0);

        const bindGroup = getGPUDevice().createBindGroup({
            layout: this._bindLayoutRes!.layout,
            entries: [
                { binding: OutputPass.SRC_TEXTURE_BINDING, resource: sourceView },
                { binding: OutputPass.SAMPLER_BINDING, resource: this._samplerRes!.sampler! },
                { binding: OutputPass.RESOLUTION_BINDING, resource: { buffer: this._resolutionBufferRes!.buffer! } },
                { binding: OutputPass.OUTPUT_BINDING, resource: { buffer: this._outputBufferRes!.buffer! } },
            ]
        });

        queue.enqueueBlit({
            type: RENDER_COMMAND_TYPE.POST_BLIT,
            passPriority: PASS_PRIORITY.COPY_SCREEN,
            srcView: sourceView,
            dstView: destView,
            pipeline: this._pipelines.get(destFormat)!.pipeline,
            bindGroup,
            viewport,
            viewportX: x,
            viewportY: y,
            viewportW: w,
            viewportH: h,
            loadOp,
            clearValue: { r: clear[0], g: clear[1], b: clear[2], a: clear[3] },
        });
    }

    /** 解析本帧输出目标的纹理格式；无源可输出时返回 null。 */
    private resolveDestinationFormat(renderer: Renderer, viewport: Viewport): GPUTextureFormat | null {
        const postPass = viewport.passes.find(p => p.name === PASS_NAME.POST_PROCESS) as any;
        const hasSource = !!postPass?.getResultView?.() || !!viewport.sceneTarget;
        if (!hasSource) return null;
        const destTarget = viewport.outputTarget
            ?? (viewport.hasPostProcess ? null : viewport.renderTarget);
        return destTarget?.format ?? renderer.format!;
    }


    /** 惰性创建采样器、BindGroup 布局与 UBO（仅首次）。 */
    private ensureResources(): void {
        if (this._bindLayoutRes) return;
        this._samplerRes = new GPUSamplerResource({
            minFilter: FILTER_MODE.LINEAR,
            magFilter: FILTER_MODE.LINEAR,
            addressModeU: ADDRESS_MODE.CLAMP_TO_EDGE,
            addressModeV: ADDRESS_MODE.CLAMP_TO_EDGE,
        });
        this._bindLayoutRes = new GPUBindGroupLayoutResource({
            entries: [
                { binding: OutputPass.SRC_TEXTURE_BINDING, visibility: GPUShaderStage.FRAGMENT, texture: {} },
                { binding: OutputPass.SAMPLER_BINDING, visibility: GPUShaderStage.FRAGMENT, sampler: {} },
                { binding: OutputPass.RESOLUTION_BINDING, visibility: GPUShaderStage.FRAGMENT, buffer: {} },
                { binding: OutputPass.OUTPUT_BINDING, visibility: GPUShaderStage.FRAGMENT, buffer: {} },
            ]
        });
        this._resolutionBufferRes = new GPUBufferResource({
            size: 8,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        });
        this._outputBufferRes = new GPUBufferResource({
            size: (OUTPUT_UNIFORM_FLOATS + 4) * 4,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        });
    }

    /** 为指定目标格式惰性创建输出管线（按格式缓存）。 */
    private ensurePipeline(format: GPUTextureFormat): void {
        if (this._pipelines.has(format)) return;
        const device = getGPUDevice();
        const pipeLayout = device.createPipelineLayout({
            bindGroupLayouts: [this._bindLayoutRes!.layout]
        });
        const code = ShaderManager.get(['post/present'], [], this._shaderPublic);
        const mod = device.createShaderModule({ code });
        this._pipelines.set(format, new GPURenderPipelineResource({
            label: `output-${format}`,
            layout: pipeLayout,
            vertex: { module: mod, entryPoint: ENTRY_POINT.VERTEX },
            fragment: { module: mod, entryPoint: ENTRY_POINT.FRAGMENT, targets: [{ format }] },
            primitive: { topology: TOPOLOGY.TRIANGLE_LIST },
        }));
    }

    /** 释放采样器、UBO、BindGroup 布局与全部管线。 */
    public destroy(): void {
        if (this._samplerRes) ResourceManager.instance.release(this._samplerRes);
        if (this._resolutionBufferRes) ResourceManager.instance.release(this._resolutionBufferRes);
        if (this._outputBufferRes) ResourceManager.instance.release(this._outputBufferRes);
        if (this._bindLayoutRes) ResourceManager.instance.release(this._bindLayoutRes);
        for (const pipeline of this._pipelines.values()) {
            ResourceManager.instance.release(pipeline);
        }
        this._pipelines.clear();
        this._samplerRes = null;
        this._resolutionBufferRes = null;
        this._outputBufferRes = null;
        this._bindLayoutRes = null;
    }
}

