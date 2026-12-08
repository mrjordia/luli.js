import { AbstractMaterial, AbstractMaterialConfig } from "./abstract-material";
import { DEPTH_COMPARE_MODE, MESH_MATERIAL_SIDE, STENCIL_PASS_MODE, TOPOLOGY, VERTEX_ATTRIBUTE_LOCATION } from '../constant';
import { AbstractMeshGeometry } from "../geometry/abstract-mesh-geometry";
import { SkinnedMeshGeometry } from "../geometry/skinned-mesh-geometry";
import { INSTANCE_SHADER_KEYS } from "../geometry/instance-buffer";
import { MATERIAL_UBO_FLOATS, packClipPlanes } from "./clip-plane";
import type { Plane } from '../math/plane';
import type { RenderableGeometry } from '../geometry/renderable-geometry';
import { Nullable } from '../util/nullable';

/**
 * 网格材质基础配置（面朝向、顶点 / 实例色、裁剪平面等）。
 * @group 材质
 */
export interface AbstractMeshMaterialConfig extends AbstractMaterialConfig {
    side: MESH_MATERIAL_SIDE;
    /** 是否把每实例颜色 alpha 乘进最终 alpha（默认 false，需配合 USE_INSTANCE_COLOR_ALPHA） */
    instanceColorAlpha?: boolean;
    /**
     * 是否启用几何体自带的每顶点颜色（默认 true）。
     * 仅在 `geometry.hasVertexColors` 成立时生效；关闭后可忽略导入资产里的 COLOR_0。
     */
    vertexColors?: boolean;
    /** 是否把顶点色 alpha 乘进最终 alpha（默认 false，需配合 USE_VERTEX_COLOR_ALPHA） */
    vertexColorAlpha?: boolean;
    /**
     * 世界空间裁剪平面（`dot(n, p) + d >= 0` 保留）。
     * 平面数量决定是否产生 `USE_CLIP_PLANES_WORLD` 着色器变体；
     * **平面数值/数量变化不会重建管线**（由 uniform 中的数量驱动循环）。
     */
    clipPlanes?: ReadonlyArray<Plane>;
    /**
     * 对象本地空间裁剪平面（普通网格=模型空间、蒙皮=骨架空间、实例批=批内本地空间）。
     * 是否非空决定 `USE_CLIP_PLANES_LOCAL` 变体（会额外输出 `positionObject` varying）。
     */
    localClipPlanes?: ReadonlyArray<Plane>;
    /** 多平面组合语义：false=并集（默认），true=交集 */
    clipIntersection?: boolean;
    /** 裁剪边缘 epsilon（默认 0） */
    clipEpsilon?: number;
}

/**
 * 绘制趟变体的覆盖项（`createPassVariant`）。
 * 只包含"会影响管线状态 / 排序"的字段，贴图与几何共享。
 */
export interface MaterialPassVariantOverrides {
    side?: MESH_MATERIAL_SIDE;
    colorWrite?: boolean;
    /** 是否参与混合（mask 趟通常关闭） */
    blend?: boolean;
    /** 是否启用顶点色（默认继承模板材质） */
    vertexColors?: boolean;
    /** 是否把顶点色 alpha 乘进最终 alpha（默认继承模板材质） */
    vertexColorAlpha?: boolean;
    depthWriteEnabled?: Nullable<boolean>;
    depthCompare?: Nullable<DEPTH_COMPARE_MODE>;
    stencilMode?: STENCIL_PASS_MODE;
    stencilReference?: number;
    /** 绘制顺序（= 最终 sortOrder 的一部分） */
    renderOrder?: number;
}

/**
 * 网格材质抽象基类：在 {@link AbstractMaterial} 基础上处理顶点 / 实例 / 蒙皮 / 裁剪等网格专属逻辑。
 *
 * @remarks
 * 负责创建法线/顶点属性布局、实例矩阵与实例颜色绑定、裁剪平面 UBO 打包，
 * 并支持通过 `createPassVariant` 派生绘制趟变体（如模板 mask / 封口填充趟）。
 * @group 材质
 */
export abstract class AbstractMeshMaterial extends AbstractMaterial {

    public static readonly BINDING_TEXTURE_ALBEDO = 2;
    public static readonly BINDING_TEXTURE_ALBEDO_KEY = 'bindingMaterialTextureAlbedo';

    /** 实例矩阵 4 列与实例颜色的 shader location 占位符键 */
    public static readonly INSTANCE_MATRIX_0_LOCATION_KEY = INSTANCE_SHADER_KEYS.MATRIX_0;
    public static readonly INSTANCE_MATRIX_1_LOCATION_KEY = INSTANCE_SHADER_KEYS.MATRIX_1;
    public static readonly INSTANCE_MATRIX_2_LOCATION_KEY = INSTANCE_SHADER_KEYS.MATRIX_2;
    public static readonly INSTANCE_MATRIX_3_LOCATION_KEY = INSTANCE_SHADER_KEYS.MATRIX_3;
    public static readonly INSTANCE_COLOR_LOCATION_KEY = INSTANCE_SHADER_KEYS.COLOR;

    /** 是否把每实例颜色 alpha 乘进最终 alpha（网格粒子淡出；默认关闭以保持兼容） */
    protected _instanceColorAlpha = false;

    /** 是否启用几何体自带的每顶点颜色（默认开启；仅在几何体携带时生效） */
    protected _vertexColors = true;
    /** 是否把顶点色 alpha 乘进最终 alpha（默认关闭，避免不透明物体被意外变透明） */
    protected _vertexColorAlpha = false;

    /** 世界空间裁剪平面（引用语义：移动平面后请调用 {@link updateClipPlanes}） */
    protected _clipPlanes: Plane[] = [];
    /** 对象本地空间裁剪平面 */
    protected _localClipPlanes: Plane[] = [];
    /** 多平面组合语义：false=并集，true=交集（仅写 uniform，不改变管线） */
    protected _clipIntersection = false;
    /** 裁剪边缘 epsilon（仅写 uniform） */
    protected _clipEpsilon = 0;
    /**
     * 材质 UBO 全量暂存（512B / 128 floats）。
     * 子类先填 albedo/PBR 参数，再调用 {@link writeClipPlaneUniformData} 与 {@link writeMaterialUbo}，
     * 以"整块写入"的方式保证设备丢失恢复时可以回放当前内容。
     */
    protected readonly _materialUboData = new Float32Array(MATERIAL_UBO_FLOATS);

    constructor(config: Partial<AbstractMeshMaterialConfig> = {}) {
        super(config);
        this._instanceColorAlpha = config.instanceColorAlpha ?? false;
        this._vertexColors = config.vertexColors ?? true;
        this._vertexColorAlpha = config.vertexColorAlpha ?? false;
        this._shaderPublic.set(AbstractMeshMaterial.BINDING_TEXTURE_ALBEDO_KEY, AbstractMeshMaterial.BINDING_TEXTURE_ALBEDO);
        this._shaderPublic.set(AbstractMeshGeometry.UV_LOCATION_KEY, AbstractMeshGeometry.UV_LOCATION);
        this._shaderPublic.set(AbstractMeshGeometry.NORMAL_LOCATION_KEY, AbstractMeshGeometry.NORMAL_LOCATION);
        this._shaderPublic.set(AbstractMeshGeometry.TANGENT_LOCATION_KEY, AbstractMeshGeometry.TANGENT_LOCATION);
        this._shaderPublic.set(AbstractMeshGeometry.COLOR_LOCATION_KEY, AbstractMeshGeometry.COLOR_LOCATION);
        this._shaderPublic.set(AbstractMeshGeometry.UV2_LOCATION_KEY, AbstractMeshGeometry.UV2_LOCATION);
        this._shaderPublic.set(SkinnedMeshGeometry.JOINTS_LOCATION_KEY, SkinnedMeshGeometry.JOINTS_LOCATION);
        this._shaderPublic.set(SkinnedMeshGeometry.WEIGHTS_LOCATION_KEY, SkinnedMeshGeometry.WEIGHTS_LOCATION);
        this._shaderPublic.set(AbstractMeshMaterial.INSTANCE_MATRIX_0_LOCATION_KEY, VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_0);
        this._shaderPublic.set(AbstractMeshMaterial.INSTANCE_MATRIX_1_LOCATION_KEY, VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_1);
        this._shaderPublic.set(AbstractMeshMaterial.INSTANCE_MATRIX_2_LOCATION_KEY, VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_2);
        this._shaderPublic.set(AbstractMeshMaterial.INSTANCE_MATRIX_3_LOCATION_KEY, VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_3);
        this._shaderPublic.set(AbstractMeshMaterial.INSTANCE_COLOR_LOCATION_KEY, VERTEX_ATTRIBUTE_LOCATION.INSTANCE_COLOR);
        this._side = config.side ?? MESH_MATERIAL_SIDE.FRONT;
        // 裁剪平面：直接拷贝引用数组（外部数组后续变化不影响材质），平面对象本身按引用共享
        this._clipPlanes = config.clipPlanes ? Array.from(config.clipPlanes) : [];
        this._localClipPlanes = config.localClipPlanes ? Array.from(config.localClipPlanes) : [];
        this._clipIntersection = config.clipIntersection ?? false;
        this._clipEpsilon = config.clipEpsilon ?? 0;
    }

    public get topology(): TOPOLOGY {
        return TOPOLOGY.TRIANGLE_LIST;
    }

    /**
     * 每实例颜色 alpha 开关。
     * 开启后片元会把 `instanceColor.a` 乘进最终 alpha（并在接近 0 时 discard）；
     * 会改变管线特征签名，需与 `geometry.hasInstanceColor` 同时成立才生效。
     */
    public get instanceColorAlpha(): boolean {
        return this._instanceColorAlpha;
    }

    public set instanceColorAlpha(value: boolean) {
        if (this._instanceColorAlpha === value) return;
        this._instanceColorAlpha = value;
        this.invalidateFeatureKey();
    }

    /**
     * 是否启用几何体自带的每顶点颜色（默认 true）。
     * 仅在几何体 `hasVertexColors` 时生效（`USE_VERTEX_COLOR`）；切换会重建一次管线。
     */
    public get vertexColors(): boolean {
        return this._vertexColors;
    }

    public set vertexColors(value: boolean) {
        if (this._vertexColors === value) return;
        this._vertexColors = value;
        this.invalidateFeatureKey();
    }

    /**
     * 是否把顶点色 alpha 乘进最终 alpha（默认 false）。
     * 只有 `vertexColors` 生效且材质透明时才有实际效果；切换会重建一次管线。
     */
    public get vertexColorAlpha(): boolean {
        return this._vertexColorAlpha;
    }

    public set vertexColorAlpha(value: boolean) {
        if (this._vertexColorAlpha === value) return;
        this._vertexColorAlpha = value;
        this.invalidateFeatureKey();
    }

    /** 世界空间裁剪平面（只读视图；移动平面后请调用 {@link updateClipPlanes}） */
    public get clipPlanes(): ReadonlyArray<Plane> { return this._clipPlanes; }

    /**
     * 设置世界空间裁剪平面。
     * 仅"空 ↔ 非空"切换会失效管线特征签名（产生/移除 `USE_CLIP_PLANES_WORLD` 变体）；
     * 平面数量与数值变化只写 uniform，不会重建管线。
     */
    public set clipPlanes(planes: ReadonlyArray<Plane> | null | undefined) {
        this.setPlaneList(planes, false);
    }

    /** 对象本地空间裁剪平面（只读视图） */
    public get localClipPlanes(): ReadonlyArray<Plane> { return this._localClipPlanes; }

    /** 设置对象本地空间裁剪平面（语义同 {@link clipPlanes}，影响 `USE_CLIP_PLANES_LOCAL`） */
    public set localClipPlanes(planes: ReadonlyArray<Plane> | null | undefined) {
        this.setPlaneList(planes, true);
    }

    public addClipPlane(plane: Plane): void {
        if (this._clipPlanes.indexOf(plane) !== -1) return;
        const wasEmpty = this._clipPlanes.length === 0;
        this._clipPlanes.push(plane);
        if (wasEmpty) this.invalidateFeatureKey();
        this.queueUpdateParams();
    }

    public removeClipPlane(plane: Plane): void {
        const index = this._clipPlanes.indexOf(plane);
        if (index === -1) return;
        this._clipPlanes.splice(index, 1);
        if (this._clipPlanes.length === 0) this.invalidateFeatureKey();
        this.queueUpdateParams();
    }

    public clearClipPlanes(): void {
        if (this._clipPlanes.length === 0) return;
        this._clipPlanes.length = 0;
        this.invalidateFeatureKey();
        this.queueUpdateParams();
    }

    public addLocalClipPlane(plane: Plane): void {
        if (this._localClipPlanes.indexOf(plane) !== -1) return;
        const wasEmpty = this._localClipPlanes.length === 0;
        this._localClipPlanes.push(plane);
        if (wasEmpty) this.invalidateFeatureKey();
        this.queueUpdateParams();
    }

    public removeLocalClipPlane(plane: Plane): void {
        const index = this._localClipPlanes.indexOf(plane);
        if (index === -1) return;
        this._localClipPlanes.splice(index, 1);
        if (this._localClipPlanes.length === 0) this.invalidateFeatureKey();
        this.queueUpdateParams();
    }

    public clearLocalClipPlanes(): void {
        if (this._localClipPlanes.length === 0) return;
        this._localClipPlanes.length = 0;
        this.invalidateFeatureKey();
        this.queueUpdateParams();
    }

    /** 是否启用世界空间裁剪（对应编译开关 `USE_CLIP_PLANES_WORLD`） */
    public get hasWorldClipPlanes(): boolean { return this._clipPlanes.length > 0; }

    /** 是否启用对象本地空间裁剪（对应编译开关 `USE_CLIP_PLANES_LOCAL`） */
    public get hasLocalClipPlanes(): boolean { return this._localClipPlanes.length > 0; }

    /** 多平面组合语义：false=并集（任一平面外即丢弃），true=交集（全部平面外才丢弃） */
    public get clipIntersection(): boolean { return this._clipIntersection; }

    /** 切换组合语义只写 uniform，不重建管线 */
    public set clipIntersection(value: boolean) {
        if (this._clipIntersection === value) return;
        this._clipIntersection = value;
        this.queueUpdateParams();
    }

    /** 裁剪边缘 epsilon（世界单位，用于抑制共面 z-fighting） */
    public get clipEpsilon(): number { return this._clipEpsilon; }

    public set clipEpsilon(value: number) {
        const next = typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
        if (this._clipEpsilon === next) return;
        this._clipEpsilon = next;
        this.queueUpdateParams();
    }

    /**
     * 平面数值被外部修改后手动刷新 uniform（例如每帧移动剖切面）。
     * 只上传数据，不重建管线、不失效 BindGroup。
     */
    public updateClipPlanes(): void {
        this.queueUpdateParams();
    }

    /**
     * 顶点着色器是否需要输出世界坐标。
     * 雾效与世界空间裁剪共用同一个 `positionWorld` varying；
     * basic 等默认不输出该值的材质用它派生 `USE_WORLD_POSITION`。
     */
    protected get needsWorldPositionVarying(): boolean {
        return this._fogEnabled || this.hasWorldClipPlanes;
    }

    /** 收集裁剪相关的编译开关（各材质在 getShaderCode 中调用） */
    protected collectClipDefines(defines: string[]): void {
        if (this.hasWorldClipPlanes) defines.push('USE_CLIP_PLANES_WORLD');
        if (this.hasLocalClipPlanes) defines.push('USE_CLIP_PLANES_LOCAL');
    }

    /**
     * 收集顶点色相关的编译开关（各网格材质在 getShaderCode 中调用）。
     *
     * 仅当“材质开启顶点色”且“几何体真正携带颜色”时才产生 define，
     * 保证不会出现“有 USE_VERTEX_COLOR 却没有 location 11 属性”的管线校验失败。
     */
    protected collectVertexColorDefines(defines: string[], geometry: RenderableGeometry): void {
        if (!this._vertexColors || !geometry.hasVertexColors) return;
        defines.push('USE_VERTEX_COLOR');
        if (this._vertexColorAlpha) defines.push('USE_VERTEX_COLOR_ALPHA');
    }

    private setPlaneList(planes: ReadonlyArray<Plane> | null | undefined, local: boolean): void {
        const next = planes ? Array.from(planes) : [];
        const current = local ? this._localClipPlanes : this._clipPlanes;
        const hadPlanes = current.length > 0;
        current.length = 0;
        for (let i = 0; i < next.length; i++) current.push(next[i]);
        if (hadPlanes !== (current.length > 0)) this.invalidateFeatureKey();
        this.queueUpdateParams();
    }

    /** 把当前裁剪平面打包进材质 UBO 暂存区（子类写 uniform 前调用） */
    protected writeClipPlaneUniformData(): void {
        packClipPlanes(this._clipPlanes, this._localClipPlanes, this._materialUboData, {
            intersection: this._clipIntersection,
            epsilon: this._clipEpsilon,
        });
    }

    /**
     * 一次性写入完整材质 UBO（512B，offset 0）。
     * 整块写入会让 `GPUBufferResource` 记录数据源，设备丢失恢复时可自动回放。
     */
    protected writeMaterialUbo(): void {
        if (!this._uniformBufferRes) return;
        this._uniformBufferRes.write(this._materialUboData, 0);
    }

    /**
     * 复制材质：贴图按引用共享、裁剪平面数组复制。
     * 用于生成绘制趟变体或需要独立管线状态的副本。
     */
    public abstract clone(): AbstractMeshMaterial;

    /**
     * 生成绘制趟变体：复制本材质并覆盖管线/排序状态。
     * 变体拥有独立 UBO 与 BindGroup，但共享贴图；销毁时调用 `destroy()`（不会销毁共享贴图）。
     *
     * 典型用法（封口 mask 趟）：
     * ```ts
     * const mask = material.createPassVariant({
     *     side: MESH_MATERIAL_SIDE.BACK,
     *     colorWrite: false, blend: false,
     *     depthWriteEnabled: false, depthCompare: DEPTH_COMPARE_MODE.LESS,
     *     stencilMode: STENCIL_PASS_MODE.MASK_WRITE, renderOrder: 1000,
     * });
     * ```
     */
    public createPassVariant(overrides: MaterialPassVariantOverrides = {}): AbstractMeshMaterial {
        const variant = this.clone();
        if (overrides.side !== undefined) variant.side = overrides.side;
        if (overrides.colorWrite !== undefined) variant.colorWrite = overrides.colorWrite;
        if (overrides.blend !== undefined) variant.blend = overrides.blend;
        if (overrides.vertexColors !== undefined) variant.vertexColors = overrides.vertexColors;
        if (overrides.vertexColorAlpha !== undefined) variant.vertexColorAlpha = overrides.vertexColorAlpha;
        if (overrides.depthWriteEnabled !== undefined) variant.depthWriteEnabled = overrides.depthWriteEnabled;
        if (overrides.depthCompare !== undefined) variant.depthCompare = overrides.depthCompare;
        if (overrides.stencilMode !== undefined) variant.stencilMode = overrides.stencilMode;
        if (overrides.stencilReference !== undefined) variant.stencilReference = overrides.stencilReference;
        if (overrides.renderOrder !== undefined) variant.renderOrder = overrides.renderOrder;
        return variant;
    }

    protected computeFeatureKey(): string {
        const clip = `${this.hasWorldClipPlanes ? 1 : 0}${this.hasLocalClipPlanes ? 1 : 0}`;
        return `${super.computeFeatureKey()}:ica:${this._instanceColorAlpha ? 1 : 0}` +
            `:clip:${clip}` +
            `:vc:${this._vertexColors ? 1 : 0}` +
            `:vca:${this._vertexColorAlpha ? 1 : 0}`;
    }

}