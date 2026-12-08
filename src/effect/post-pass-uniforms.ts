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
 * 只负责「pipeline / bind group layout / sampler」——按 `shader × 格式` 缓存，
 * **不持有 uniform buffer**：参数由 `UniformArena` 的每 Pass 槽位提供（动态偏移）。
 *
 * 统一 binding 布局：
 *
 * | binding | 内容 |
 * |---|---|
 * | 0 | `srcTexture`（采样源） |
 * | 1 | `textureSampler` |
 * | 2 | `frame`（`PostFrame` 48B，**hasDynamicOffset**） |
 * | 3.. | 额外采样纹理（`extraTextureBinding0` …） |
 * @group 特效
 */
export class PostPassUniforms {
    public static readonly SRC_BINDING = 0;
    public static readonly SAMPLER_BINDING = 1;
    public static readonly FRAME_BINDING = 2;
    public static readonly EXTRA_BINDING_BASE = 3;
    /** `PostFrame` 的字节大小（`resolution`+pad+`p0`+`p1`）。 */
    public static readonly FRAME_BYTES = 48;

    private readonly _shaderKey: string;
    private readonly _extraTextureCount: number;

    private _layoutRes: GPUBindGroupLayoutResource | null = null;
    private _samplerRes: GPUSamplerResource | null = null;
    private _pipelines = new Map<string, GPURenderPipelineResource>();
    /** 溢出兜底用的一次性 buffer（每次覆盖，destroy 时释放） */
    private _fallbackBuffer: Nullable<GPUBuffer> = null;
    private readonly _shaderPublic: ShaderPublic;

    constructor(shaderKey: string, extraTextureCount = 0) {
        this._shaderKey = shaderKey;
        this._extraTextureCount = Math.max(0, Math.floor(extraTextureCount));

        const entries: Array<[string, number]> = [
            ['bindGroupDefault', 0],
            ['srcTextureBinding', PostPassUniforms.SRC_BINDING],
            ['samplerBinding', PostPassUniforms.SAMPLER_BINDING],
            ['frameBinding', PostPassUniforms.FRAME_BINDING],
        ];
        for (let i = 0; i < this._extraTextureCount; i++) {
            entries.push([`extraTextureBinding${i}`, PostPassUniforms.EXTRA_BINDING_BASE + i]);
        }
        this._shaderPublic = new ShaderPublic(...entries);
    }

    /** 着色器名。 */
    public get shaderKey(): string {
        return this._shaderKey;
    }

    /**
     * 指定格式的管线是否已就绪。
     * @param format 目标纹理格式
     * @returns 已就绪返回 `true`
     */
    public hasPipeline(format: GPUTextureFormat): boolean {
        return this._pipelines.has(format);
    }

    /**
     * 确保 layout / sampler / 目标格式 pipeline 就绪（惰性创建）。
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
     * 为一个 Pass 的槽位创建 bind group。
     *
     * @param views 依次为 `srcTexture` 与额外纹理
     * @param uniformBuffer `UniformArena` 的底层 buffer
     * @param slot 该 Pass 的槽位
     * @returns bind group 与需要一并传给 `setBindGroup` 的动态偏移
     */
    public bind(
        views: GPUTextureView[],
        uniformBuffer: GPUBuffer,
        slot: UniformSlot
    ): { bindGroup: GPUBindGroup; dynamicOffsets: number[] } {
        if (views.length < 1 + this._extraTextureCount) {
            throw new Error(
                `[PostChain] ${this._shaderKey} 需要 ${1 + this._extraTextureCount} 个纹理视图，实际 ${views.length}`
            );
        }
        this._ensureResources();

        // 溢出兜底：arena 不给偏移，用一次性 buffer（每帧最多几条，代价可接受）
        const useFallback = slot.fallback || !uniformBuffer;
        const buffer = useFallback ? this._ensureFallbackBuffer(slot) : uniformBuffer;

        const entries: GPUBindGroupEntry[] = [
            { binding: PostPassUniforms.SRC_BINDING, resource: views[0] },
            { binding: PostPassUniforms.SAMPLER_BINDING, resource: this._samplerRes!.sampler! },
            {
                binding: PostPassUniforms.FRAME_BINDING,
                resource: { buffer, offset: 0, size: PostPassUniforms.FRAME_BYTES },
            },
        ];
        for (let i = 0; i < this._extraTextureCount; i++) {
            entries.push({
                binding: PostPassUniforms.EXTRA_BINDING_BASE + i,
                resource: views[1 + i],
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
                size: PostPassUniforms.FRAME_BYTES,
                usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
            });
        }
        device.queue.writeBuffer(this._fallbackBuffer, 0, slot.data as unknown as GPUAllowSharedBufferSource);
        return this._fallbackBuffer;
    }

    /** 惰性创建采样器与 BindGroup 布局。 */
    private _ensureResources(): void {
        if (this._layoutRes) return;
        this._samplerRes = new GPUSamplerResource({
            minFilter: FILTER_MODE.LINEAR,
            magFilter: FILTER_MODE.LINEAR,
            addressModeU: ADDRESS_MODE.CLAMP_TO_EDGE,
            addressModeV: ADDRESS_MODE.CLAMP_TO_EDGE,
        });

        const entries: GPUBindGroupLayoutEntry[] = [
            { binding: PostPassUniforms.SRC_BINDING, visibility: GPUShaderStage.FRAGMENT, texture: {} },
            { binding: PostPassUniforms.SAMPLER_BINDING, visibility: GPUShaderStage.FRAGMENT, sampler: {} },
            {
                binding: PostPassUniforms.FRAME_BINDING,
                visibility: GPUShaderStage.FRAGMENT,
                buffer: {
                    type: 'uniform',
                    hasDynamicOffset: true,
                    minBindingSize: PostPassUniforms.FRAME_BYTES,
                },
            },
        ];
        for (let i = 0; i < this._extraTextureCount; i++) {
            entries.push({
                binding: PostPassUniforms.EXTRA_BINDING_BASE + i,
                visibility: GPUShaderStage.FRAGMENT,
                texture: {},
            });
        }
        this._layoutRes = new GPUBindGroupLayoutResource({ entries });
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
