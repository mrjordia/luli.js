import { Nullable } from '../util/nullable';
import { UUIDGenerator } from '../util/uuid';
import { Color3 } from '../math/color3';
import { BLEND_MODE, BUFFER_TYPE, DEPTH_COMPARE_MODE, MATERIAL_BIND_RESOURCE_KIND, MESH_MATERIAL_SIDE, STENCIL_PASS_MODE, TOPOLOGY, VIEW_DIMENSION } from '../constant';
import * as Algebra from '../math/algebra';
import { getGPUDevice } from '../core/gpu-device-provider';
import { GPUBufferResource } from '../core/resource/gpu-buffer-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import { ShaderPublic } from '../shader/shader-public';
import { AbstractGeometry } from '../geometry/abstract-geometry';
import { RenderableGeometry } from '../geometry/renderable-geometry';
import { GPUBindGroupLayoutResource } from '../core/resource/gpu-bind-group-layout-resource';
import { COLOR_SPACE } from '../color/color-space';
import { COLOR_PIPELINE_MODE } from '../color/color-management';
import type { MaterialShaderContext } from './material-shader-context';

/**
 * 材质基础配置（颜色 / 不透明度 / 混合 / 深度 / 模板等公共项）。
 * @group 材质
 */
export interface AbstractMaterialConfig {
    name: string;
    albedoColor: Color3;
    /** albedoColor 的颜色空间；默认 SRGB（glTF baseColorFactor 请显式传 LINEAR_SRGB）。 */
    albedoColorSpace?: COLOR_SPACE;
    opacity: number;
    transparent: boolean;
    /** 深度写覆盖；null/省略表示沿用视口配置 */
    depthWriteEnabled?: Nullable<boolean>;
    /** 混合模式（默认 ALPHA），仅在 transparent = true 时生效 */
    blendMode?: BLEND_MODE;
    /** 是否写入颜色（默认 true）；false 用于模板遮罩/封口 mask 趟 */
    colorWrite?: boolean;
    /** 深度比较覆盖；null/省略表示沿用视口配置 */
    depthCompare?: Nullable<DEPTH_COMPARE_MODE>;
    /** 语义化模板模式（默认 NONE） */
    stencilMode?: STENCIL_PASS_MODE;
    /** 动态模板参考值（0-255，默认 1），不改变管线 */
    stencilReference?: number;
}

/**
 * 材质抽象基类。
 *
 * @remarks
 * 负责材质 UBO / BindGroup 的创建与缓存、混合 / 深度 / 模板等管线状态，
 * 以及设备丢失后的统一重建（内部注册表）。混合 / 深度写 / 颜色写 / 模板模式变化会触发管线重建。
 * @group 材质
 */
export abstract class AbstractMaterial {
    /** 设备丢失恢复时用于统一重建材质 GPU 状态 */
    private static readonly _registry = new Set<AbstractMaterial>();

    public readonly name: string;
    public readonly id: string = UUIDGenerator.generate();
    public enabled: boolean = true;
    public blend: boolean = true;
    public renderOrder: number = 0;

    public _bindGroup: Nullable<GPUBindGroup> = null;

    protected _albedoColor: Color3;
    /** albedoColor 的输入颜色空间；默认 SRGB。 */
    protected _albedoColorSpace: COLOR_SPACE = COLOR_SPACE.SRGB;
    protected _opacity: number;
    protected _transparent: boolean;
    protected _uniformBufferRes: Nullable<GPUBufferResource> = null;
    protected _side: MESH_MATERIAL_SIDE = MESH_MATERIAL_SIDE.DOUBLE;
    /** 是否参与雾效（材质级开关，变化会触发管线重建） */
    protected _fogEnabled: boolean = true;
    /** 深度写覆盖；null = 沿用视口配置（变化会触发管线重建） */
    protected _depthWriteEnabled: Nullable<boolean> = null;
    /** 混合模式（变化会触发管线重建） */
    protected _blendMode: BLEND_MODE = BLEND_MODE.ALPHA;
    /** 是否写入颜色（变化会触发管线重建） */
    protected _colorWrite: boolean = true;
    /** 深度比较覆盖；null = 沿用视口配置（变化会触发管线重建） */
    protected _depthCompare: Nullable<DEPTH_COMPARE_MODE> = null;
    /** 语义化模板模式（变化会触发管线重建） */
    protected _stencilMode: STENCIL_PASS_MODE = STENCIL_PASS_MODE.NONE;
    /** 动态模板参考值（0-255），只写 RenderPass，不改变管线 */
    protected _stencilReference: number = 1;

    protected _shaderPublic: ShaderPublic;
    private _bindGroupLayoutRes: Nullable<GPUBindGroupLayoutResource> = null;
    private _version: number = 0;
    private _needsUpdate: boolean = false;
    /** 管线特征签名缓存 */
    private _featureKey: string | null = null;

    public static readonly BINDING_UBO = 0;
    public static readonly BINDING_UBO_KEY = 'bindingMaterialUbo';
    public static readonly BINDING_SAMPLER = 1;
    public static readonly BINDING_SAMPLER_KEY = 'bindingMaterialSampler';

    constructor(config?: Partial<AbstractMaterialConfig>) {
        this._shaderPublic = new ShaderPublic(
            [AbstractMaterial.BINDING_UBO_KEY, AbstractMaterial.BINDING_UBO],
            [AbstractMaterial.BINDING_SAMPLER_KEY, AbstractMaterial.BINDING_SAMPLER],
            [AbstractGeometry.POSITION_LOCATION_KEY, AbstractGeometry.POSITION_LOCATION],
        );
        this.name = config?.name || 'AbstractMaterial';
        this._albedoColor = config?.albedoColor ?? new Color3(1, 1, 1);
        this._albedoColorSpace = config?.albedoColorSpace ?? COLOR_SPACE.SRGB;
        this._opacity = Math.max(0, Math.min(1, config?.opacity ?? 1.0));
        this._transparent = config?.transparent ?? (this._opacity < 1.0);
        this.blend = this._transparent;
        this._depthWriteEnabled = config?.depthWriteEnabled ?? null;
        this._blendMode = config?.blendMode ?? BLEND_MODE.ALPHA;
        this._colorWrite = config?.colorWrite ?? true;
        this._depthCompare = config?.depthCompare ?? null;
        this._stencilMode = config?.stencilMode ?? STENCIL_PASS_MODE.NONE;
        this._stencilReference = AbstractMaterial.clampStencilReference(config?.stencilReference);
        AbstractMaterial._registry.add(this);
    }

    /** 模板参考值必须是 0-255 的整数（WebGPU `GPUStencilValue`） */
    private static clampStencilReference(value: Nullable<number> | undefined): number {
        if (typeof value !== 'number' || !Number.isFinite(value)) return 1;
        return Math.max(0, Math.min(255, Math.floor(value)));
    }

    public get version(): number {
        return this._version;
    }

    /**
     * 影响 RenderPipeline / shader 拓扑的特征签名，子类按需覆盖（如贴图有无对应的 define）。
     * 只应包含"会改变管线对象"的因素：opacity、颜色等只写 uniform 的值不要放进来，
     * 否则会导致每帧新建管线。
     */
    protected computeFeatureKey(): string {
        const depth = this._depthWriteEnabled === null
            ? 'viewport'
            : (this._depthWriteEnabled ? '1' : '0');
        const depthCompare = this._depthCompare === null ? 'viewport' : this._depthCompare;
        return `side:${this._side}` +
            `:fog:${this._fogEnabled ? 1 : 0}` +
            `:acs:${this._albedoColorSpace}` +
            `:depth:${depth}` +
            `:dcmp:${depthCompare}` +
            `:blend:${this._blendMode}` +
            `:cw:${this._colorWrite ? 1 : 0}` +
            `:sten:${this._stencilMode}`;
    }

    /** 惰性计算的管线特征签名 */
    public get featureKey(): string {
        if (this._featureKey === null) {
            this._featureKey = this.computeFeatureKey();
        }
        return this._featureKey;
    }

    /**
     * 使缓存的 BindGroup 失效。
     * 贴图等"绑定资源"变化后必须调用，否则会继续绑定旧纹理。
     */
    public invalidateBindGroup(): void {
        this._bindGroup = null;
    }

    /** 使管线特征签名失效（会影响 shader define 的状态变化后调用） */
    public invalidateFeatureKey(): void {
        this._featureKey = null;
    }

    public needsUpdate(): void {
        this._needsUpdate = true;
        this._version++;
        this.invalidateFeatureKey();
        this.invalidateBindGroup();
    }

    public abstract get topology(): TOPOLOGY;

    public get bindGroup(): GPUBindGroup {
        if (this._bindGroup) return this._bindGroup;
        this.createBindGroup();
        return this._bindGroup!;
    }

    protected createBindGroup(): void {
        if (!this._uniformBufferRes) {
            this.initUniformBuffer();
        }

        this._bindGroupEntries.length = 0;
        this._bindGroupLayoutEntries.length = 0;
        this.setBindGroupEntries();
        // 绑定点集合通常由材质类固定，布局只创建一次；
        // 若重复创建会在管线缓存里不断产生新的 layout id，导致管线数量膨胀。
        if (!this._bindGroupLayoutRes) {
            this._bindGroupLayoutRes = new GPUBindGroupLayoutResource(this.bindGroupLayoutDescriptor);
        }
        this._bindGroup = getGPUDevice().createBindGroup({
            layout: this._bindGroupLayoutRes.layout,
            entries: this._bindGroupEntries,
        });
    }

    /**
     * 使 BindGroupLayout 也失效（子类若动态增删绑定点时调用）。
     * 一般材质只需 {@link invalidateBindGroup}。
     */
    public invalidateBindGroupLayout(): void {
        if (this._bindGroupLayoutRes) {
            ResourceManager.instance.release(this._bindGroupLayoutRes);
            this._bindGroupLayoutRes = null;
        }
        this._bindGroup = null;
    }

    protected _bindGroupEntries: { binding: number, resource: GPUBindingResource }[] = [];
    protected _bindGroupLayoutEntries: GPUBindGroupLayoutEntry[] = [];
    public get bindGroupLayoutDescriptor(): GPUBindGroupLayoutDescriptor {
        return { entries: this._bindGroupLayoutEntries, label: this.id };
    }
    protected addBindGroupEntry(kind: MATERIAL_BIND_RESOURCE_KIND, visibility: number, resource: GPUBindingResource): void {
        const bindingIndex = this._bindGroupLayoutEntries.length;
        this._bindGroupEntries.push({ binding: bindingIndex, resource: resource });
        switch (kind) {
            case MATERIAL_BIND_RESOURCE_KIND.UBO:
                this._bindGroupLayoutEntries.push({ binding: bindingIndex, visibility: visibility, buffer: { type: BUFFER_TYPE.UNIFORM } });
                break;
            case MATERIAL_BIND_RESOURCE_KIND.SAMPLER:
                this._bindGroupLayoutEntries.push({ binding: bindingIndex, visibility: visibility, sampler: {} });
                break;
            case MATERIAL_BIND_RESOURCE_KIND.TEXTURE_2D:
                this._bindGroupLayoutEntries.push({ binding: bindingIndex, visibility: visibility, texture: { viewDimension: VIEW_DIMENSION.TWO_D } });
                break;
            case MATERIAL_BIND_RESOURCE_KIND.TEXTURE_CUBE:
                this._bindGroupLayoutEntries.push({ binding: bindingIndex, visibility: visibility, texture: { viewDimension: VIEW_DIMENSION.CUBE } });
                break;
        }
    }

    public get bindGroupLayout(): GPUBindGroupLayout {
        if (!this._bindGroupLayoutRes) {
            this.createBindGroup();
        }
        return this._bindGroupLayoutRes!.layout;
    }

    public get albedoColor(): Color3 { return this._albedoColor; }

    /** albedoColor 的输入颜色空间。 */
    public get albedoColorSpace(): COLOR_SPACE { return this._albedoColorSpace; }

    public set albedoColorSpace(value: COLOR_SPACE) {
        if (this._albedoColorSpace === value) return;
        this._albedoColorSpace = value;
        this.invalidateFeatureKey();
    }

    /**
     * 收集 albedo 相关的 sRGB 解码开关（各材质在 getShaderCode 中调用）。
     *
     * - `DECODE_ALBEDO_COLOR_SRGB`：材质 `albedoColor` 按 sRGB 解码；
     * - `DECODE_ALBEDO_SRGB`：albedo 贴图按 sRGB 解码；
     * - 由 `context` 决定是否产生 define；
     */
    protected collectAlbedoSrgbDefines(
        defines: string[],
        context: MaterialShaderContext | undefined,
        textureColorSpace?: COLOR_SPACE | null,
        includeAlbedoColor = true
    ): void {
        if (!context) return;
        if (includeAlbedoColor && this._albedoColorSpace === COLOR_SPACE.SRGB) {
            defines.push('DECODE_ALBEDO_COLOR_SRGB');
        }
        if (textureColorSpace === COLOR_SPACE.SRGB) {
            defines.push('DECODE_ALBEDO_SRGB');
        }
    }

    /** 每实例颜色 sRGB 解码。 */
    protected collectInstanceColorSrgbDefines(
        defines: string[],
        context: MaterialShaderContext | undefined,
        hasInstanceColor: boolean,
        instanceColorSpace?: COLOR_SPACE | null
    ): void {
        if (!context || !hasInstanceColor) return;
        if ((instanceColorSpace ?? COLOR_SPACE.SRGB) === COLOR_SPACE.SRGB) {
            defines.push('DECODE_INSTANCE_COLOR_SRGB');
        }
    }

    /** 顶点颜色 sRGB 解码（仅用于 BasePoints / BaseLine 这类显式声明颜色空间的图元）。 */
    protected collectVertexColorSrgbDefines(
        defines: string[],
        context: MaterialShaderContext | undefined,
        hasVertexColors: boolean,
        vertexColorSpace?: COLOR_SPACE | null
    ): void {
        if (!context || !hasVertexColors) return;
        if ((vertexColorSpace ?? COLOR_SPACE.SRGB) === COLOR_SPACE.SRGB) {
            defines.push('DECODE_VERTEX_COLOR_SRGB');
        }
    }

    /**
     * 收集最终输出变换开关：
     * - HDR：OUTPUT_HDR（线性，OutputPass 处理）；
     * - LDR_SRGB / AUTO：OUTPUT_TONEMAP，直接写 Canvas 时追加 OUTPUT_SRGB。
     */
    protected collectOutputDefines(
        defines: string[],
        context: MaterialShaderContext | undefined
    ): void {
        if (!context) return;
        if (context.colorManagement.mode === COLOR_PIPELINE_MODE.HDR) {
            defines.push('OUTPUT_HDR');
            return;
        }
        defines.push('OUTPUT_TONEMAP');
        if (context.encodeOutput) {
            defines.push('OUTPUT_SRGB');
        }
    }

    public set albedoColor(color: Color3) {
        Algebra.Copy(color, this._albedoColor);
        this.queueUpdateParams();
    }

    public set opacity(opacity: number) {
        this._opacity = Math.max(0, Math.min(1, opacity));
        this._transparent = this._opacity < 1.0;
        this.blend = this._transparent;
        this.queueUpdateParams();
    }

    public get opacity(): number { return this._opacity; }

    public get side(): MESH_MATERIAL_SIDE { return this._side; }

    /**
     * 面朝向（决定 cullMode）。变化会触发管线重建。
     * 供多趟绘制变体使用（如封口 mask 趟需要画背面 → `MESH_MATERIAL_SIDE.BACK`）。
     */
    public set side(value: MESH_MATERIAL_SIDE) {
        if (this._side === value) return;
        this._side = value;
        this.invalidateFeatureKey();
    }

    public get fogEnabled(): boolean { return this._fogEnabled; }

    /**
     * 材质级雾开关。
     * 关闭后该材质编译出的着色器不包含雾代码（不定义 `USE_FOG`），
     * 因此会改变管线特征签名并触发一次管线重建；用于 UI / 线框等需要排除雾的物体。
     */
    public set fogEnabled(value: boolean) {
        if (this._fogEnabled === value) return;
        this._fogEnabled = value;
        this.invalidateFeatureKey();
    }

    /**
     * 深度写覆盖。
     * - null（默认）：沿用视口 `depthOptions.depthWriteEnabled`；
     * - false：适合半透明粒子/特效，避免互相深度裁剪；
     * - true：强制写入深度。
     *
     * 变化会改变管线特征签名（缓存键），触发一次管线重建。
     */
    public get depthWriteEnabled(): Nullable<boolean> {
        return this._depthWriteEnabled;
    }

    public set depthWriteEnabled(value: Nullable<boolean>) {
        if (this._depthWriteEnabled === value) return;
        this._depthWriteEnabled = value;
        this.invalidateFeatureKey();
    }

    /**
     * 混合模式（仅在 `blend = true` 时生效）。
     * 变化会改变管线特征签名，触发一次管线重建。
     */
    public get blendMode(): BLEND_MODE {
        return this._blendMode;
    }

    public set blendMode(mode: BLEND_MODE) {
        if (this._blendMode === mode) return;
        this._blendMode = mode;
        this.invalidateFeatureKey();
    }

    /**
     * 是否写入颜色（默认 true）。
     * `false` 时管线 `writeMask = 0`，适合模板遮罩/封口 mask 趟：只写深度/模板，不写颜色。
     * 变化会改变管线特征签名。
     */
    public get colorWrite(): boolean {
        return this._colorWrite;
    }

    public set colorWrite(value: boolean) {
        if (this._colorWrite === value) return;
        this._colorWrite = value;
        this.invalidateFeatureKey();
    }

    /**
     * 深度比较覆盖。
     * - null（默认）：沿用视口 `depthOptions.depthCompare`；
     * - 其他值：该材质使用自己的比较函数（如 mask 趟用 `LESS`、封口面用 `ALWAYS`）。
     *
     * 变化会改变管线特征签名。
     */
    public get depthCompare(): Nullable<DEPTH_COMPARE_MODE> {
        return this._depthCompare;
    }

    public set depthCompare(value: Nullable<DEPTH_COMPARE_MODE>) {
        if (this._depthCompare === value) return;
        this._depthCompare = value;
        this.invalidateFeatureKey();
    }

    /** 语义化模板模式（进入管线特征签名） */
    public get stencilMode(): STENCIL_PASS_MODE {
        return this._stencilMode;
    }

    public set stencilMode(mode: STENCIL_PASS_MODE) {
        if (this._stencilMode === mode) return;
        this._stencilMode = mode;
        this.invalidateFeatureKey();
    }

    /** 是否启用模板（NONE 之外的所有模式） */
    public get stencilEnabled(): boolean {
        return this._stencilMode !== STENCIL_PASS_MODE.NONE;
    }

    /**
     * 动态模板参考值（0-255）。
     * WebGPU 通过 `RenderPassEncoder.setStencilReference` 按 draw 设置，
     * 因此修改它 **不会** 重建管线。
     */
    public get stencilReference(): number {
        return this._stencilReference;
    }

    public set stencilReference(value: number) {
        this._stencilReference = AbstractMaterial.clampStencilReference(value);
    }

    public get uniformBufferRes(): Nullable<GPUBufferResource> { return this._uniformBufferRes; }

    protected queueUpdateParams(): void {
        if (this._uniformBufferRes) {
            this.updateMaterialParamsInternal();
        }
    }

    public abstract getShaderCode(
        geometry: RenderableGeometry,
        context?: MaterialShaderContext
    ): string;

    protected abstract setBindGroupEntries(): void;
    protected abstract initUniformBuffer(): void;
    protected abstract updateMaterialParamsInternal(): void;

    /**
     * 设备丢失恢复后重建材质 GPU 状态。
     * Uniform Buffer 由 ResourceManager 统一重建，这里重新上传参数并失效旧 BindGroup。
     */
    public recreate(): void {
        this._bindGroup = null;
        if (this._bindGroupLayoutRes) {
            ResourceManager.instance.release(this._bindGroupLayoutRes);
            this._bindGroupLayoutRes = null;
        }
        this._bindGroupEntries.length = 0;
        this._bindGroupLayoutEntries.length = 0;

        if (this._uniformBufferRes) {
            // 确保底层 Buffer 已在新设备上创建
            this._uniformBufferRes.recreate();
            this.updateMaterialParamsInternal();
        }

        this.needsUpdate();
    }

    /** 设备丢失恢复时重建全部已创建材质 */
    public static recreateAll(): void {
        for (const material of Array.from(AbstractMaterial._registry)) {
            try {
                material.recreate();
            } catch (error) {
                console.error(
                    `[AbstractMaterial] 材质 ${material.name} 重建失败`,
                    error
                );
            }
        }
    }

    public destroy(): void {
        AbstractMaterial._registry.delete(this);
        if (this._uniformBufferRes) {
            ResourceManager.instance.release(this._uniformBufferRes);
            this._uniformBufferRes = null;
        }
        if (this._bindGroupLayoutRes) {
            ResourceManager.instance.release(this._bindGroupLayoutRes);
            this._bindGroupLayoutRes = null;
        }
        this._bindGroup = null;
        this._shaderPublic.destroy();
    }
}