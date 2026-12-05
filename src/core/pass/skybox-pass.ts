import {
    ADDRESS_MODE,
    COMPONENT_TYPE,
    ENTRY_POINT,
    FILTER_MODE,
    PASS_NAME,
    PASS_PRIORITY,
    RENDER_COMMAND_TYPE,
    TOPOLOGY,
    VIEW_DIMENSION,
} from '../../constant';
import { Renderer } from '../renderer';
import { Viewport } from '../viewport';
import { RenderPass } from './render-pass';
import type { AbstractTexture } from '../../texture/abstract-texture';
import { AbstractCameraComponent } from '../../camera/abstract-camera-component';
import * as Algebra from '../../math/algebra';
import { Matrix44 } from '../../math/matrix44';
import { COLOR_PIPELINE_MODE } from '../../color/color-management';
import { TONE_MAPPING } from '../../color/tone-mapping';
import { packOutputUniform } from '../../color/output-uniform';
import { ShaderManager } from '../../shader/shader-manager';
import { ShaderPublic } from '../../shader/shader-public';
import { ResourceManager } from '../resource/resource-manager';
import { GPUBindGroupLayoutResource } from '../resource/gpu-bind-group-layout-resource';
import { GPUBufferResource } from '../resource/gpu-buffer-resource';
import { GPURenderPipelineResource } from '../resource/gpu-render-pipeline-resource';
import { getGPUDevice } from '../gpu-device-provider';
import type { Nullable } from '../../util/nullable';

/** `SkyboxUniform` 字节数：mat4（64B）+ output（16B）+ extra（16B）。 */
export const SKYBOX_UNIFORM_BYTES = 96;

/**
 * 天空盒 Pass（ADR-0003 Phase 4）。
 *
 * - **位置**：清屏之后、几何之前（`PASS_PRIORITY.SKYBOX = 60`）；
 * - **几何**：全屏三角形 + 逆 viewProjection 求方向（不建 cube mesh）；
 * - **深度**：走 POST_BLIT 路径（无深度附件），几何随后正常覆盖；
 * - **颜色**：与材质同一套输出语义 —— HDR 输出线性（交给 OutputPass），
 *   LDR 在这里做 exposure/tonemap/编码；
 * - **多视口**：用 `viewport.pixel*` 做 viewport/scissor，只填本视口区域。
 */
export class SkyboxPass extends RenderPass {
    public readonly name = PASS_NAME.SKYBOX;
    public readonly priority = PASS_PRIORITY.SKYBOX;

    public static readonly BIND_GROUP = 0;
    public static readonly UNIFORM_BINDING = 0;
    public static readonly CUBE_BINDING = 1;
    public static readonly SAMPLER_BINDING = 2;

    private static readonly _shaderPublic = new ShaderPublic(
        ['bindGroupDefault', SkyboxPass.BIND_GROUP],
        ['skyboxUniformBinding', SkyboxPass.UNIFORM_BINDING],
        ['skyboxCubeBinding', SkyboxPass.CUBE_BINDING],
        ['skyboxSamplerBinding', SkyboxPass.SAMPLER_BINDING]
    );

    private _layoutRes: Nullable<GPUBindGroupLayoutResource> = null;
    private _uniformRes: Nullable<GPUBufferResource> = null;
    private _sampler: Nullable<GPUSampler> = null;
    private readonly _pipelines = new Map<string, GPURenderPipelineResource>();
    private readonly _uniformData = new Float32Array(SKYBOX_UNIFORM_BYTES / 4);
    private readonly _inverseViewProjection = new Matrix44();
    private _cubeTexture: Nullable<AbstractTexture> = null;
    private _bindGroup: Nullable<GPUBindGroup> = null;

    public prepare(renderer: Renderer, viewport?: Viewport): void {
        if (!viewport) return;

        this._cubeTexture = this.resolveBackground(viewport);
        if (!this._cubeTexture) return;

        this.ensureResources();
        this.ensurePipeline(
            this.resolveFormat(renderer, viewport),
            this.resolveDepthFormat(renderer, viewport),
            this.resolveSampleCount(renderer, viewport)
        );
        this.updateUniform(viewport);

        this._bindGroup = getGPUDevice().createBindGroup({
            layout: this._layoutRes!.layout,
            entries: [
                { binding: SkyboxPass.UNIFORM_BINDING, resource: { buffer: this._uniformRes!.buffer! } },
                { binding: SkyboxPass.CUBE_BINDING, resource: this._cubeTexture.getView() },
                { binding: SkyboxPass.SAMPLER_BINDING, resource: this._sampler! },
            ],
        });
    }

    public render(renderer: Renderer, viewport: Viewport): void {
        if (!this._cubeTexture || !this._bindGroup) return;

        const pipeline = this._pipelines.get(
            this.pipelineKey(
                this.resolveFormat(renderer, viewport),
                this.resolveDepthFormat(renderer, viewport),
                this.resolveSampleCount(renderer, viewport)
            )
        );
        if (!pipeline) return;

        // 画在**当前 pass 内**（ClearPass 已开好 pass、几何随后追加 draw）：
        // 不能用 POST_BLIT —— 它会结束当前 pass，导致后续几何的 DRAW 被丢弃。
        viewport.commandQueue.enqueueFullscreenDraw({
            type: RENDER_COMMAND_TYPE.FULLSCREEN_DRAW,
            passPriority: this.priority,
            pipeline: pipeline.pipeline,
            bindGroup: this._bindGroup,
            // 只填本视口矩形：共享 HDR 目标是 Canvas 尺寸，必须裁剪
            viewportX: viewport.pixelX,
            viewportY: viewport.pixelY,
            viewportW: viewport.pixelWidth,
            viewportH: viewport.pixelHeight,
        });
    }

    public destroy(): void {
        for (const pipeline of this._pipelines.values()) {
            ResourceManager.instance.release(pipeline);
        }
        this._pipelines.clear();
        if (this._layoutRes) ResourceManager.instance.release(this._layoutRes);
        if (this._uniformRes) ResourceManager.instance.release(this._uniformRes);
        this._layoutRes = null;
        this._uniformRes = null;
        this._sampler = null;
        this._bindGroup = null;
        this._cubeTexture = null;
    }

    /** 解析 `scene.config.background` 对应的 cube 纹理。 */
    private resolveBackground(viewport: Viewport): Nullable<AbstractTexture> {
        const background = viewport.scene.config.background ?? null;
        if (!background) return null;
        if (background.type === 'cube') return background.texture;
        return viewport.scene.config.environment?.specularCube ?? null;
    }

    private resolveFormat(renderer: Renderer, viewport: Viewport): GPUTextureFormat {
        return viewport.colorTarget?.format ?? renderer.format!;
    }

    /**
     * 当前 pass 的深度附件格式（天空与几何共用同一条 pass）。
     *
     * - 有场景目标：用目标的深度格式（可能是 depth32float 或组合格式）；
     * - 直写 Canvas：深度来自 `RenderAttachmentManager`（固定 depth24plus-stencil8）。
     */
    private resolveDepthFormat(renderer: Renderer, viewport: Viewport): GPUTextureFormat | null {
        const target = viewport.colorTarget;
        if (target) return target.depthStencilFormat;
        return renderer.renderAttachmentManager?.depthStencilTextureResource?.descriptor?.format ?? null;
    }

    /**
     * 当前 pass 的采样数（必须与附件一致，否则 `SetPipeline` 直接校验失败）。
     *
     * 解析顺序与 `RenderCommandQueue.executeDraw` 完全一致：
     * `colorTarget.sampleCount` → `renderAttachmentManager.sampleCount`。
     * HDR 场景目标通常是 4×，LDR 直写 Canvas 则取决于 `antialias`。
     */
    private resolveSampleCount(renderer: Renderer, viewport: Viewport): number {
        return viewport.colorTarget?.sampleCount
            ?? renderer.renderAttachmentManager?.sampleCount
            ?? 1;
    }

    private pipelineKey(
        format: GPUTextureFormat,
        depthFormat: GPUTextureFormat | null,
        sampleCount: number
    ): string {
        return `${format}|${depthFormat ?? 'none'}|msaa${sampleCount}`;
    }

    private ensureResources(): void {
        if (this._layoutRes) return;

        this._layoutRes = new GPUBindGroupLayoutResource({
            entries: [
                {
                    binding: SkyboxPass.UNIFORM_BINDING,
                    visibility: GPUShaderStage.FRAGMENT,
                    buffer: { type: 'uniform' },
                },
                {
                    binding: SkyboxPass.CUBE_BINDING,
                    visibility: GPUShaderStage.FRAGMENT,
                    texture: { viewDimension: VIEW_DIMENSION.CUBE, sampleType: 'float' },
                },
                {
                    binding: SkyboxPass.SAMPLER_BINDING,
                    visibility: GPUShaderStage.FRAGMENT,
                    sampler: { type: 'filtering' },
                },
            ],
        });

        this._uniformRes = new GPUBufferResource({
            size: SKYBOX_UNIFORM_BYTES,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        });

        this._sampler = getGPUDevice().createSampler({
            magFilter: FILTER_MODE.LINEAR,
            minFilter: FILTER_MODE.LINEAR,
            mipmapFilter: FILTER_MODE.LINEAR,
            addressModeU: ADDRESS_MODE.CLAMP_TO_EDGE,
            addressModeV: ADDRESS_MODE.CLAMP_TO_EDGE,
            addressModeW: ADDRESS_MODE.CLAMP_TO_EDGE,
        });
    }

    private ensurePipeline(
        format: GPUTextureFormat,
        depthFormat: GPUTextureFormat | null,
        sampleCount: number
    ): void {
        const key = this.pipelineKey(format, depthFormat, sampleCount);
        if (this._pipelines.has(key)) return;

        const device = getGPUDevice();
        const pipeLayout = device.createPipelineLayout({
            bindGroupLayouts: [this._layoutRes!.layout],
        });
        const code = ShaderManager.get(['skybox/fragment'], [], SkyboxPass._shaderPublic);
        const module = device.createShaderModule({ code, label: 'skybox/fragment' });

        // 天空与几何共用同一条 pass：pipeline 的附件状态（格式 + 深度 + **采样数**）必须完全一致。
        // 不写深度（`depthWriteEnabled: false`），几何随后用 `less` 覆盖；
        // 顶点在远平面（z = 1）→ `less-equal` 对清屏后的 1.0 通过。
        const depthStencil = depthFormat
            ? {
                format: depthFormat,
                depthWriteEnabled: false,
                depthCompare: 'less-equal' as const,
            }
            : undefined;

        this._pipelines.set(key, new GPURenderPipelineResource({
            label: `skybox-${key}`,
            layout: pipeLayout,
            vertex: { module, entryPoint: ENTRY_POINT.VERTEX },
            fragment: { module, entryPoint: ENTRY_POINT.FRAGMENT, targets: [{ format }] },
            primitive: { topology: TOPOLOGY.TRIANGLE_LIST },
            depthStencil,
            multisample: { count: Math.max(1, Math.floor(sampleCount)) },
        }));
    }

    /** 写 uniform：逆 viewProjection + 与材质一致的曝光/tonemap/编码参数。 */
    private updateUniform(viewport: Viewport): void {
        const camera = viewport.camera.getComponent<AbstractCameraComponent>(COMPONENT_TYPE.CAMERA);
        if (!camera) return;

        Algebra.InvertMat44(camera.viewProjectionMatrix, this._inverseViewProjection);

        const data = this._uniformData;
        data.set(this._inverseViewProjection.elements, 0);

        const cm = viewport.effectiveColorManagement;
        const hdr = cm.mode === COLOR_PIPELINE_MODE.HDR;
        // HDR：输出线性（exposure/tonemap 交给 OutputPass）
        const outputConfig = hdr
            ? { ...cm, exposure: 0, toneMapping: TONE_MAPPING.NONE, dither: false }
            : cm;
        const packed = packOutputUniform(outputConfig);

        data[16] = packed[0];   // exposureScale
        data[17] = packed[1];   // toneMapping id
        data[18] = packed[2] | (hdr ? 0 : (viewport.materialEncodesOutput ? 1 : 0));
        data[19] = 0;           // mip：天空用 mip0
        // extra.x = 环境旋转（Phase 6）：与 IBL 的 params.w 保持一致
        data[20] = viewport.scene.config.environmentRotation;

        getGPUDevice().queue.writeBuffer(this._uniformRes!.buffer!, 0, data);
    }
}
