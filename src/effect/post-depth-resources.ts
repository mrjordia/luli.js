import { ADDRESS_MODE, ENTRY_POINT, FILTER_MODE, TOPOLOGY } from '../constant';
import { ResourceManager } from '../core/resource/resource-manager';
import { GPUSamplerResource } from '../core/resource/gpu-sampler-resource';
import { GPURenderPipelineResource } from '../core/resource/gpu-render-pipeline-resource';
import { GPUBindGroupLayoutResource } from '../core/resource/gpu-bind-group-layout-resource';
import { getGPUDevice } from '../core/gpu-device-provider';
import { ShaderManager } from '../shader/shader-manager';
import { ShaderPublic } from '../shader/shader-public';
import { UniformSlot } from '../core/render/uniform-arena';
import { Nullable } from '../util/nullable';

/**
 *
 * | binding | 内容 |
 * |---|---|
 * | 0 | `depthTexture`（`texture_depth_2d`） |
 * | 1 | `depthSampler`（`NEAREST` + `non-filtering`） |
 * | 2 | `frame`（`PostFrame` 48B，**hasDynamicOffset**） |
 * | 3.. | 额外采样纹理（`extraTextureBinding0` …，用于双边模糊读 AO） |
 *
 * 与 `PostPassUniforms` 的差异在 binding 0 的类型与额外纹理的起始位置；
 * uniform 同样由 `UniformArena` 的每 Pass 槽位提供。
 * @group 特效
 */
export class PostDepthResources {
    public static readonly SRC_BINDING = 0;
    public static readonly SAMPLER_BINDING = 1;
    public static readonly FRAME_BINDING = 2;
    public static readonly FRAME_BYTES = 48;
    /** 额外纹理的起始 binding（与 `PostPassUniforms` 保持一致）。 */
    public static readonly EXTRA_BINDING_BASE = 3;

    private readonly _shaderKey: string;
    private readonly _extraTextureCount: number;
    /** binding 0 是否为多采样深度（S4）。 */
    private readonly _multisampledDepth: boolean;
    /** binding 0 是否为浮点深度 `texture_2d<f32>`（S4 解析结果）。 */
    private readonly _floatDepth: boolean;
    private _layoutRes: GPUBindGroupLayoutResource | null = null;
    private _samplerRes: GPUSamplerResource | null = null;
    private _pipelines = new Map<string, GPURenderPipelineResource>();
    private _fallbackBuffer: Nullable<GPUBuffer> = null;
    private readonly _shaderPublic: ShaderPublic;

    /**
     * @param shaderKey 着色器名（`post/ssao/blur` 等）
     * @param extraTextureCount binding 3 起的额外纹理数量（0 = 只读深度）
     * @param options.multisampledDepth binding 0 是否为 `texture_depth_multisampled_2d`（S4 深度解析）
     * @param options.floatDepth binding 0 是否为**浮点深度**（`texture_2d<f32>`，S4 解析结果 `r32float`）。
     *   `r32float` 不可过滤，故使用 `unfilterable-float` + `non-filtering` 采样器。
     */
    constructor(
        shaderKey: string,
        extraTextureCount = 0,
        options: { multisampledDepth?: boolean; floatDepth?: boolean } = {}
    ) {
        this._shaderKey = shaderKey;
        this._extraTextureCount = Math.max(0, Math.floor(extraTextureCount));
        this._multisampledDepth = options.multisampledDepth === true;
        this._floatDepth = options.floatDepth === true;

        const entries: Array<[string, number]> = [
            ['bindGroupDefault', 0],
            ['srcTextureBinding', PostDepthResources.SRC_BINDING],
            ['samplerBinding', PostDepthResources.SAMPLER_BINDING],
            ['frameBinding', PostDepthResources.FRAME_BINDING],
        ];
        for (let i = 0; i < this._extraTextureCount; i++) {
            entries.push([`extraTextureBinding${i}`, PostDepthResources.EXTRA_BINDING_BASE + i]);
        }
        this._shaderPublic = new ShaderPublic(...entries);
    }

    /** 着色器名。 */
    public get shaderKey(): string {
        return this._shaderKey;
    }

    /**
     * 准备资源并按键与目标格式惰性创建管线。
     * @param format 目标纹理格式
     */
    public prepare(format: GPUTextureFormat): void {
        this._ensureResources();
        if (this._pipelines.has(format)) return;

        const device = getGPUDevice();
        const pipeLayout = device.createPipelineLayout({
            bindGroupLayouts: [this._layoutRes!.layout],
        });
        const code = ShaderManager.get([this._shaderKey], [], this._shaderPublic);
        const module = device.createShaderModule({ code, label: this._shaderKey });

        this._pipelines.set(format, new GPURenderPipelineResource({
            label: `${this._shaderKey}-${format}`,
            layout: pipeLayout,
            vertex: { module, entryPoint: ENTRY_POINT.VERTEX },
            fragment: { module, entryPoint: ENTRY_POINT.FRAGMENT, targets: [{ format }] },
            primitive: { topology: TOPOLOGY.TRIANGLE_LIST },
        }));
    }

    /**
     * 取指定格式的输出管线（须先 `prepare`）。
     * @param format 目标纹理格式
     * @returns 渲染管线
     * @throws 未 prepare 该格式时抛出
     */
    public pipeline(format: GPUTextureFormat): GPURenderPipeline {
        const res = this._pipelines.get(format);
        if (!res) throw new Error(`[PostChain] pipeline 未准备：${this._shaderKey} (${format})`);
        return res.pipeline;
    }

    /**
     * 为深度 Pass 的槽位创建 bind group。
     * @param depthView 深度纹理视图（binding 0）
     * @param extraViews 额外纹理视图（binding 3 起）
     * @param uniformBuffer uniform arena 的底层 buffer
     * @param slot 本 Pass 的 uniform 槽位
     * @returns bindGroup 与 dynamicOffsets
     */
    public bind(
        depthView: GPUTextureView,
        extraViews: GPUTextureView[],
        uniformBuffer: GPUBuffer,
        slot: UniformSlot
    ): { bindGroup: GPUBindGroup; dynamicOffsets: number[] } {
        if (extraViews.length < this._extraTextureCount) {
            throw new Error(
                `[PostChain] ${this._shaderKey} 需要 ${this._extraTextureCount} 个额外纹理视图，实际 ${extraViews.length}`
            );
        }
        this._ensureResources();

        const useFallback = slot.fallback || !uniformBuffer;
        const buffer = useFallback ? this._ensureFallbackBuffer(slot) : uniformBuffer;

        const entries: GPUBindGroupEntry[] = [
            { binding: PostDepthResources.SRC_BINDING, resource: depthView },
            { binding: PostDepthResources.SAMPLER_BINDING, resource: this._samplerRes!.sampler! },
            {
                binding: PostDepthResources.FRAME_BINDING,
                resource: { buffer, offset: 0, size: PostDepthResources.FRAME_BYTES },
            },
        ];
        for (let i = 0; i < this._extraTextureCount; i++) {
            entries.push({
                binding: PostDepthResources.EXTRA_BINDING_BASE + i,
                resource: extraViews[i],
            });
        }

        return {
            bindGroup: getGPUDevice().createBindGroup({
                layout: this._layoutRes!.layout,
                entries,
            }),
            dynamicOffsets: useFallback ? [] : [slot.offset],
        };
    }

    /** 兜底 uniform buffer（arena 溢出 / 无 buffer 时使用，写入槽位数据）。 */
    private _ensureFallbackBuffer(slot: UniformSlot): GPUBuffer {
        const device = getGPUDevice();
        if (!this._fallbackBuffer) {
            this._fallbackBuffer = device.createBuffer({
                label: `${this._shaderKey}-uniform-fallback`,
                size: PostDepthResources.FRAME_BYTES,
                usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
            });
        }
        device.queue.writeBuffer(this._fallbackBuffer, 0, slot.data as unknown as GPUAllowSharedBufferSource);
        return this._fallbackBuffer;
    }

    /** 惰性创建采样器与 BindGroup 布局（按 multisampled / float 深度决定 binding 0 类型）。 */
    private _ensureResources(): void {
        if (this._layoutRes) return;
        this._samplerRes = new GPUSamplerResource({
            minFilter: FILTER_MODE.NEAREST,
            magFilter: FILTER_MODE.NEAREST,
            addressModeU: ADDRESS_MODE.CLAMP_TO_EDGE,
            addressModeV: ADDRESS_MODE.CLAMP_TO_EDGE,
        });
        this._layoutRes = new GPUBindGroupLayoutResource({
            entries: [
                {
                    binding: PostDepthResources.SRC_BINDING,
                    visibility: GPUShaderStage.FRAGMENT,
                    texture: this._multisampledDepth
                        ? { sampleType: 'depth', multisampled: true }
                        : this._floatDepth
                            ? { sampleType: 'unfilterable-float' }
                            : { sampleType: 'depth' },
                },
                { binding: PostDepthResources.SAMPLER_BINDING, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'non-filtering' } },
                {
                    binding: PostDepthResources.FRAME_BINDING,
                    visibility: GPUShaderStage.FRAGMENT,
                    buffer: {
                        type: 'uniform',
                        hasDynamicOffset: true,
                        minBindingSize: PostDepthResources.FRAME_BYTES,
                    },
                },
                ...Array.from({ length: this._extraTextureCount }, (_, i) => ({
                    binding: PostDepthResources.EXTRA_BINDING_BASE + i,
                    visibility: GPUShaderStage.FRAGMENT,
                    texture: {},
                })),
            ],
        });
    }

    /** 释放采样器、BindGroup 布局、全部管线与兜底 buffer。 */
    public destroy(): void {
        if (this._samplerRes) ResourceManager.instance.release(this._samplerRes);
        if (this._layoutRes) ResourceManager.instance.release(this._layoutRes);
        for (const pipeline of this._pipelines.values()) {
            ResourceManager.instance.release(pipeline);
        }
        this._pipelines.clear();
        try { this._fallbackBuffer?.destroy(); } catch { /* ignore */ }
        this._fallbackBuffer = null;
        this._samplerRes = null;
        this._layoutRes = null;
    }
}
