import { UUIDGenerator } from '../util/uuid';
import { Nullable } from '../util/nullable';
import { Scene, FogConfig } from './scene';
import { RenderTarget } from './render-target';
import { ATTACHMENT_LOAD_OP, ATTACHMENT_STORE_OP, COMPONENT_TYPE, DEPTH_COMPARE_MODE, PASS_NAME } from '../constant';
import { AbstractCameraComponent } from '../camera/abstract-camera-component';
import { GraphicComponent } from '../graphic/graphic-component';
import type { InstancedMeshComponent } from '../graphic/instanced-mesh-component';
import type { RenderableGeometry } from '../geometry/renderable-geometry';
import * as Algebra from '../math/algebra';
import { Matrix44 } from '../math/matrix44';
import { Ray, raySphereAt, rayTriangleAt } from '../math/ray';
import { Sphere } from '../math/sphere';
import { Vector3 } from '../math/vector3';
import { Stats } from '../util/stats';
import { RENDER_STATS_TYPE } from './render/render-stats';
import { Color4 } from '../math/color4';
import { RenderPass } from './pass/render-pass';
import { Entity } from './entity';
import { RenderSystem } from './system/render-system';
import { Engine } from './engine';
import { CameraSystem } from './system/camera-system';
import { AbstractSystem } from './system/abstract-system';
import { TransformSystem } from './system/transform-system';
import { LightSystem } from './system/light-system';
import { RenderCommandQueue } from './render/render-command-queue';
import { AnimationSystem } from './system/animation-system';
import { AttachmentSystem } from './system/attachment-system';
import { ParticleSystem } from './system/particle-system';
import { GpgpuSystem } from './system/gpgpu-system';
import { ClipCapSystem } from './system/clip-cap-system';
import { resolveFog } from './system/fog-uniform';
import { COLOR_SPACE } from '../color/color-space';
import {
    COLOR_PIPELINE_MODE,
    ColorManagementConfig,
    ResolvedColorManagementConfig,
    resolveViewportColorManagement,
} from '../color/color-management';
import type { MaterialShaderContext } from '../material/material-shader-context';
import type { Renderer } from './renderer';

/**
 * 视口清屏 / 附件加载存储选项。
 * @group 引擎
 */
export interface ViewportClearOptions {
    /** 颜色附件加载操作（load / clear） */
    colorLoadOp: ATTACHMENT_LOAD_OP;
    /** 颜色附件存储操作（store / discard） */
    colorStoreOp: ATTACHMENT_STORE_OP;
    /** 深度附件加载操作 */
    depthLoadOp: ATTACHMENT_LOAD_OP;
    /** 深度附件存储操作 */
    depthStoreOp: ATTACHMENT_STORE_OP;
    /** 模板附件加载操作 */
    stencilLoadOp: ATTACHMENT_LOAD_OP;
    /** 模板附件存储操作 */
    stencilStoreOp: ATTACHMENT_STORE_OP;
    /** 清屏颜色 */
    colorClearValue: Color4;
    /** 清屏色输入空间；默认 SRGB。LDR_SRGB/HDR 按目标空间转换。 */
    colorClearColorSpace?: COLOR_SPACE;
    /** 深度清屏值 */
    depthClearValue: number;
    /** 模板清屏值 */
    stencilClearValue: number;
}

/**
 * 视口深度测试选项。
 * @group 引擎
 */
export interface ViewportDepthOptions {
    /** 是否写入深度 */
    depthWriteEnabled: boolean;
    /** 深度比较函数 */
    depthCompare: DEPTH_COMPARE_MODE;
}

/**
 * `renderingGroupId` 切换（开启新 RenderPass）时的附件加载策略。
 * 默认清深度、清模板（各渲染组互相独立）；保留模板可让模板遮罩跨组复用。
 */
export interface ViewportGroupTransitionOptions {
    /** 切换渲染组时保留深度（默认 false = 清深度） */
    preserveDepth?: boolean;
    /** 切换渲染组时保留模板（默认 false = 清模板） */
    preserveStencil?: boolean;
}

/**
 * 视口配置。
 * @group 引擎
 */
export interface ViewportConfig {
    /** 视口在画布上的 X（像素） */
    x: number;
    /** 视口在画布上的 Y（像素） */
    y: number;
    /** 视口宽度（像素） */
    width: number;
    /** 视口高度（像素） */
    height: number;
    /** 渲染的场景 */
    scene: Scene;
    /** 相机实体（其 CAMERA 组件作为该视口的相机） */
    camera: Entity;
    /** 离屏渲染目标；省略 / null 时直接渲染到 Canvas */
    renderTarget?: Nullable<RenderTarget>;
    /**
     * 最终输出 RT（可选）。
     * - 省略 / null：后处理或 HDR 输出到 Canvas
     * - 设置后：最终输出到该 RT（HDR/LDR 后处理均可）
     */
    outputTarget?: Nullable<RenderTarget>;
    /** 视口名称（调试用） */
    name?: string;
    /** 是否启用该视口的渲染，默认 true */
    enabled?: boolean;
    /** 视口排序索引（升序渲染，用于叠加顺序） */
    index?: number;
    /** 清屏 / 附件加载存储选项覆盖 */
    clearOptions?: Partial<ViewportClearOptions>;
    /** 深度测试选项覆盖 */
    depthOptions?: Partial<ViewportDepthOptions>;
    /**
     * 视口级雾覆盖：
     *  - 省略（undefined）→ 使用场景配置
     *  - null → 该视口禁用雾
     *  - FogConfig → 使用该配置
     */
    fog?: Nullable<FogConfig>;
    /** 渲染组切换时的附件加载策略（运行时可直接修改 `viewport.groupTransition`） */
    groupTransition?: ViewportGroupTransitionOptions;
    /**
     * 视口级颜色管理覆盖；省略时继承 Engine 配置。
     * `AUTO` 按设备能力解析为 HDR 或 LDR_SRGB。
     */
    colorManagement?: Partial<ColorManagementConfig>;
}

/**
 * 拾取（射线拾取）选项。
 * @group 引擎
 */
export interface PickOptions {
    /** 默认 `false`：包围球判定。`true`：三角级精确（仅 `AbstractIndexedGeometry`） */
    precise?: boolean;
    /** 默认 `true`：实例批内逐实例判定并返回 `instanceIndex` */
    includeInstances?: boolean;
    /** 默认 `MESH / INSTANCED_MESH / LOD_MESH` */
    componentTypes?: COMPONENT_TYPE[];
    /** 保留字段（当前只返回最近的一个命中） */
    maxResults?: number;
}

/**
 * 拾取结果。
 * @group 引擎
 */
export interface PickResult {
    /** 命中的实体 */
    entity: Entity;
    /** 命中的图形组件 */
    component: GraphicComponent;
    /** 世界空间沿射线距离 */
    distance: number;
    /** 世界空间命中点 */
    point: Vector3;
    /** 命中实例批时的实例下标（可直接用于 `setMatrixAt` / `setColorAt`） */
    instanceIndex?: number;
}

const DEFAULT_PICK_TYPES: COMPONENT_TYPE[] = [
    COMPONENT_TYPE.MESH,
    COMPONENT_TYPE.INSTANCED_MESH,
    COMPONENT_TYPE.LOD_MESH,
];

// 拾取用的模块级 scratch（单线程、同步调用；避免每次点击分配一堆向量）
const _pickRay = new Ray();
const _pickOrigin = new Vector3();
const _pickDirection = new Vector3();
const _pickNearView = new Vector3();
const _pickFarView = new Vector3();
const _pickNearWorld = new Vector3();
const _pickFarWorld = new Vector3();
const _pickSphere = new Sphere(0, 0, 0, 1);
const _pickHitPoint = new Vector3();
const _pickInstanceMatrix = new Matrix44();
const _pickInstanceWorld = new Matrix44();
const _pickVertexA = new Vector3();
const _pickVertexB = new Vector3();
const _pickVertexC = new Vector3();
const _pickCandidates: GraphicComponent[] = [];
const _pickRayHits: { component: GraphicComponent; distance: number }[] = [];

/**
 * 视口：一个「场景 + 相机 + 渲染区域」的渲染单元。
 *
 * @remarks
 * 视口拥有独立的系统集合（渲染 / 变换 / 相机 / 灯光 / 动画 / 粒子等）与 Pass 列表，
 * 由 {@link Engine} 创建与管理；支持离屏渲染目标、后处理链、视口级雾 / 颜色管理覆盖，以及射线拾取能力。
 * @group 引擎
 */
export class Viewport {
    public readonly id = UUIDGenerator.generate();
    public scene: Scene;
    public renderTarget: Nullable<RenderTarget>;
    /** 最终输出 RT；null = Canvas */
    public outputTarget: Nullable<RenderTarget>;
    public readonly name: string;
    public enabled: boolean;
    public index: number;
    public camera: Entity;
    public renderSystem: RenderSystem;
    /** 视口级雾覆盖；undefined 表示继承场景配置 */
    public fog: Nullable<FogConfig> | undefined;
    /** 视口级颜色管理覆盖；undefined 表示继承 Engine 配置 */
    private _colorManagement: Partial<ColorManagementConfig> | undefined;
    /** effectiveColorManagement 缓存（按覆盖对象引用失效） */
    private _effectiveColorManagementCache: {
        source: Partial<ColorManagementConfig> | undefined;
        value: ResolvedColorManagementConfig;
    } | null = null;
    /** 材质 shader 上下文缓存（颜色管理 + 是否直接输出到 Canvas） */
    private _materialShaderContextCache: {
        colorManagement: ResolvedColorManagementConfig;
        encodeOutput: boolean;
        value: MaterialShaderContext;
    } | null = null;
    private _sceneTarget: Nullable<RenderTarget> = null;
    /** Canvas 级共享 HDR 场景目标（多视口共享颜色/深度；Engine 拥有） */
    private _sharedSceneTarget: Nullable<RenderTarget> = null;
    /** 是否为共享场景目标的最终 OutputPass 所有者 */
    private _sharedSceneOutputOwner = false;
    /** HDR 目标创建失败后回退 LDR，避免把线性 HDR 直接写到 Canvas */
    private _sceneTargetFailed = false;
    /** 最终输出由组级 Presenter 统一执行（此时视口自身的 OutputPass 不再输出） */
    private _presentedByGroup = false;

    private _systems: AbstractSystem[] = [];
    private _lightSystem: LightSystem;
    private _transformSystem: TransformSystem;
    private _cameraSystem: CameraSystem;
    private _animationSystem: AnimationSystem;
    private _attachmentSystem: AttachmentSystem;
    private _particleSystem: ParticleSystem;

    public clearOptions: ViewportClearOptions;
    public depthOptions: ViewportDepthOptions;
    /** 渲染组切换时的附件加载策略（可运行时修改，下一帧生效） */
    public groupTransition: { preserveDepth: boolean; preserveStencil: boolean };

    private _x: number;
    private _y: number;
    private _width: number;
    private _height: number;
    private _pX = 0;
    private _pY = 0;
    private _pWidth = 1;
    private _pHeight = 1;

    private _passes: RenderPass[] = [];

    public readonly commandQueue: RenderCommandQueue;

    constructor(config: ViewportConfig, renderSystem: RenderSystem) {
        this._x = config.x;
        this._y = config.y;
        this._width = config.width;
        this._height = config.height;
        this.scene = config.scene;
        this.renderTarget = config.renderTarget ?? null;
        this.outputTarget = config.outputTarget ?? null;
        this.name = config.name ?? 'Viewport';
        this.enabled = config.enabled ?? true;
        this.index = config.index ?? 0;
        this.camera = config.camera;
        this.fog = config.fog;
        this.colorManagement = config.colorManagement;
        this.renderSystem = renderSystem;

        this._transformSystem = this.registerSystem(new TransformSystem());
        this._cameraSystem = this.registerSystem(new CameraSystem());
        this._lightSystem = this.registerSystem(new LightSystem());
        this._animationSystem = this.registerSystem(new AnimationSystem());
        this._attachmentSystem = this.registerSystem(new AttachmentSystem());
        this._particleSystem = this.registerSystem(new ParticleSystem());
        this.registerSystem(new GpgpuSystem());
        this.registerSystem(new ClipCapSystem());

        this.clearOptions = {
            colorLoadOp: ATTACHMENT_LOAD_OP.CLEAR,
            colorStoreOp: ATTACHMENT_STORE_OP.STORE,
            depthLoadOp: ATTACHMENT_LOAD_OP.CLEAR,
            depthStoreOp: ATTACHMENT_STORE_OP.STORE,
            stencilLoadOp: ATTACHMENT_LOAD_OP.CLEAR,
            stencilStoreOp: ATTACHMENT_STORE_OP.STORE,
            colorClearValue: new Color4(0.2, 0.2, 0.2, 1),
            colorClearColorSpace: COLOR_SPACE.SRGB,
            depthClearValue: 1.0,
            stencilClearValue: 0,
            ...config.clearOptions
        };

        this.depthOptions = {
            depthWriteEnabled: true,
            depthCompare: DEPTH_COMPARE_MODE.LESS,
            ...config.depthOptions
        };

        this.groupTransition = {
            preserveDepth: config.groupTransition?.preserveDepth ?? false,
            preserveStencil: config.groupTransition?.preserveStencil ?? false,
        };

        this.commandQueue = new RenderCommandQueue(this);

        if (!Engine.instance) {
            throw new Error('Engine instance not found');
        }
    }

    public get x(): number { return this.renderTarget ? 0 : this._x; }
    public get y(): number { return this.renderTarget ? 0 : this._y; }
    public get width(): number { return this.renderTarget ? 1 : this._width; }
    public get height(): number { return this.renderTarget ? 1 : this._height; }

    /**
     * 场景目标内的绘制矩形。
     *
     * - 每视口独立 HDR 目标 / 用户 RenderTarget：局部坐标 `(0,0,target.size)`；
     * - Canvas 级共享 HDR 目标：使用 Canvas 绝对矩形（目标本身与 Canvas 同尺寸）；
     * - 直接写 Canvas：使用 Canvas 绝对矩形。
     */
    public get pixelX(): number {
        if (this._sharedSceneTarget) return this._pX;
        return this.colorTarget ? 0 : this._pX;
    }

    public get pixelY(): number {
        if (this._sharedSceneTarget) return this._pY;
        return this.colorTarget ? 0 : this._pY;
    }

    public get pixelWidth(): number {
        if (this._sharedSceneTarget) return this._pWidth;
        return this.colorTarget?.width ?? this._pWidth;
    }

    public get pixelHeight(): number {
        if (this._sharedSceneTarget) return this._pHeight;
        return this.colorTarget?.height ?? this._pHeight;
    }

    /**
     * Canvas 上的绝对像素矩形（最终输出使用）。
     * 与 pixelX/pixelY 分开：场景目标可能从 (0,0) 开始，但最终输出必须落在 Canvas 的视口区域。
     */
    public get canvasPixelX(): number { return this._pX; }
    public get canvasPixelY(): number { return this._pY; }
    public get canvasPixelWidth(): number { return this._pWidth; }
    public get canvasPixelHeight(): number { return this._pHeight; }

    public get lightSystem(): LightSystem { return this._lightSystem; }

    public get cameraSystem(): CameraSystem { return this._cameraSystem; }

    /** 实际生效的雾配置：视口覆盖优先，未覆盖（undefined）时回退场景配置 */
    public get effectiveFog(): Nullable<FogConfig> {
        return resolveFog(this.scene.config.fog, this.fog);
    }

    /**
     * 视口级颜色管理覆盖；undefined 表示继承 Engine 配置。
     * 运行时请整体替换对象（或调用 `invalidateColorManagement()`），
     * 原地修改字段不会自动刷新缓存。
     */
    public get colorManagement(): Partial<ColorManagementConfig> | undefined {
        return this._colorManagement;
    }

    public set colorManagement(value: Partial<ColorManagementConfig> | undefined) {
        if (this._colorManagement === value) return;
        this._colorManagement = value;
        this._effectiveColorManagementCache = null;
    }

    /** 原地修改覆盖字段后调用，使 effectiveColorManagement 重新解析。 */
    public invalidateColorManagement(): void {
        this._effectiveColorManagementCache = null;
    }

    /** 运行时曝光（EV）；等价于替换 colorManagement.exposure。 */
    public get exposure(): number {
        return this.effectiveColorManagement.exposure;
    }

    public set exposure(value: number) {
        const next = typeof value === 'number' && Number.isFinite(value) ? value : 0;
        this.colorManagement = { ...(this.colorManagement ?? {}), exposure: next };
    }

    public setExposure(value: number): this {
        this.exposure = value;
        return this;
    }

    /** 运行时最终输出 dither 开关（仅 PresentPass/最终输出使用）。 */
    public get dither(): boolean {
        return this.effectiveColorManagement.dither;
    }

    public set dither(value: boolean) {
        this.colorManagement = { ...(this.colorManagement ?? {}), dither: !!value };
    }

    public setDither(value: boolean): this {
        this.dither = value;
        return this;
    }

    /** 实际生效的颜色管理配置：Engine 默认 + 视口覆盖（按覆盖对象引用缓存）。 */
    public get effectiveColorManagement(): ResolvedColorManagementConfig {
        const cached = this._effectiveColorManagementCache;
        if (cached && cached.source === this._colorManagement) {
            return cached.value;
        }
        let value = resolveViewportColorManagement(
            Engine.instance.colorManagement,
            this._colorManagement
        );
        const renderer = Engine.instance.renderer;
        if (value.mode === COLOR_PIPELINE_MODE.AUTO) {
            value = resolveViewportColorManagement(value, {
                mode: renderer.hdrSupported ? COLOR_PIPELINE_MODE.HDR : COLOR_PIPELINE_MODE.LDR_SRGB,
            });
        }
        if (value.mode === COLOR_PIPELINE_MODE.HDR
            && (!renderer.hdrSupported || this._sceneTargetFailed)) {
            if (!value.fallbackToLdr) {
                console.warn('[Viewport] HDR 不可用且 fallbackToLdr=false，仍回退 LDR_SRGB 以避免错误输出');
            }
            value = resolveViewportColorManagement(value, {
                mode: COLOR_PIPELINE_MODE.LDR_SRGB,
            });
        }
        this._effectiveColorManagementCache = {
            source: this._colorManagement,
            value,
        };
        return value;
    }

    /** HDR 场景目标；非 HDR 模式为 null。 */
    public get sceneTarget(): Nullable<RenderTarget> {
        return this._sharedSceneTarget ?? this._sceneTarget;
    }

    /** 是否使用 Canvas 级共享 HDR 场景目标（多视口共享颜色/深度）。 */
    public get usesSharedSceneTarget(): boolean {
        return !!this._sharedSceneTarget;
    }

    /** 是否为共享场景目标最终 OutputPass 的所有者。 */
    public get sharedSceneOutputOwner(): boolean {
        return this._sharedSceneOutputOwner;
    }

    /**
     * 最终输出是否由组级 Presenter（`GroupPresenter`）统一执行。
     *
     * 为 `true` 时该视口自身的 `OutputPass` 必须跳过，
     */
    public get presentedByGroup(): boolean {
        return this._presentedByGroup;
    }

    /** 由 `Engine` 设置：该视口是否需要让出最终输出给组级 Presenter。 */
    public setGroupPresented(value: boolean): void {
        this._presentedByGroup = value;
    }

    /**
     * 当前视口是否适合进入 Canvas 级共享 HDR 场景目标。
     *
     * 共享目标需要所有 Canvas 输出视口共用同一套场景颜色/深度；
     * 有独立 RenderTarget、后处理或最终输出 RT 的视口必须保留私有路径。
     */
    public get canUseSharedHdrSceneTarget(): boolean {
        return this.effectiveColorManagement.mode === COLOR_PIPELINE_MODE.HDR
            && !this.renderTarget
            && !this.outputTarget
            && !this.hasPostProcess;
    }

    /**
     * 由 Engine 分配共享场景目标；`target = null` 表示恢复私有目标。
     * 共享目标由 Engine 拥有，Viewport 不负责销毁。
     */
    public assignSharedSceneTarget(target: Nullable<RenderTarget>, outputOwner = false): void {
        const nextOwner = !!target && outputOwner;
        if (this._sharedSceneTarget === target && this._sharedSceneOutputOwner === nextOwner) return;
        this._sharedSceneTarget = target;
        this._sharedSceneOutputOwner = nextOwner;
        if (target) {
            // 切到共享目标后不再需要私有目标，避免浪费一整块视口尺寸的显存。
            this._sceneTarget?.destroy();
            this._sceneTarget = null;
        }
        this._materialShaderContextCache = null;
    }

    /** 本次渲染实际使用的颜色目标：共享 HDR 目标 > 私有 HDR 目标 > 用户 RenderTarget。 */
    public get colorTarget(): Nullable<RenderTarget> {
        return this._sharedSceneTarget ?? this._sceneTarget ?? this.renderTarget;
    }

    /**
     * 创建/调整 HDR 场景目标（由 Engine 每帧在像素矩形同步后调用）。
     * 非 HDR 或设备不支持时释放内部目标。
     */
    public syncSceneTarget(renderer: Renderer): void {
        // 共享目标由 Engine 统一创建/调整，Viewport 不再创建私有 HDR 目标。
        if (this._sharedSceneTarget) {
            this._sceneTarget?.destroy();
            this._sceneTarget = null;
            return;
        }
        const colorManagement = this.effectiveColorManagement;
        const useHdr = colorManagement.mode === COLOR_PIPELINE_MODE.HDR
            && renderer.hdrSupported
            && !this._sceneTargetFailed;

        if (!useHdr) {
            this._sceneTarget?.destroy();
            this._sceneTarget = null;
            if (colorManagement.mode !== COLOR_PIPELINE_MODE.HDR) {
                this._sceneTargetFailed = false;
            }
            return;
        }

        // 内部 HDR 目标按视口的 Canvas 像素矩形尺寸创建/调整；
        // 不能读 this.pixelWidth，因为它此时会优先返回旧场景目标的尺寸。
        const width = this.renderTarget ? this.renderTarget.width : this._pWidth;
        const height = this.renderTarget ? this.renderTarget.height : this._pHeight;
        if (width <= 0 || height <= 0) return;

        try {
            if (!this._sceneTarget) {
                this._sceneTarget = renderer.createRenderTarget({
                    width,
                    height,
                    format: colorManagement.hdrFormat,
                    colorSpace: COLOR_SPACE.LINEAR_SRGB,
                    depthEnabled: renderer.depthEnabled,
                    sampleCount: renderer.hdrSampleCount,
                });
            } else {
                this._sceneTarget.resize(width, height);
            }
        } catch (error) {
            console.warn('[Viewport] HDR 场景目标创建失败，回退 LDR_SRGB', error);
            this._sceneTarget?.destroy();
            this._sceneTarget = null;
            this._sceneTargetFailed = true;
            this._effectiveColorManagementCache = null;
            this._materialShaderContextCache = null;
        }
    }

    /** 是否由材质直接编码最终输出（LDR 且无后处理；RT 按其 colorSpace）。 */
    public get materialEncodesOutput(): boolean {
        if (this.effectiveColorManagement.mode === COLOR_PIPELINE_MODE.HDR) return false;
        if (this.hasPostProcess) return false;
        if (this.renderTarget) {
            return this.renderTarget.colorSpace === COLOR_SPACE.SRGB;
        }
        return true;
    }

    /** 兼容旧命名。 */
    public get colorOutputToCanvas(): boolean {
        return this.materialEncodesOutput;
    }

    /** 当前场景颜色目标的数据颜色空间。 */
    public get sceneColorSpace(): COLOR_SPACE {
        if (this._sharedSceneTarget) return this._sharedSceneTarget.colorSpace;
        if (this._sceneTarget) return this._sceneTarget.colorSpace;
        if (this.hasPostProcess) return COLOR_SPACE.LINEAR_SRGB;
        return this.renderTarget?.colorSpace ?? COLOR_SPACE.SRGB;
    }

    /** 是否包含后处理 Pass（清屏/最终输出策略使用）。 */
    public get hasPostProcess(): boolean {
        return this._passes.some(pass => pass.name === PASS_NAME.POST_PROCESS);
    }

    /** 该视口是否输出到 Canvas；返回 null 表示输出到 RT。 */
    public get canvasOutputMode(): COLOR_PIPELINE_MODE | null {
        if (this.outputTarget) return null;
        if (this.renderTarget && !this.hasPostProcess) return null;
        return this.effectiveColorManagement.mode;
    }

    /** 材质生成 shader 时使用的上下文（按颜色配置与输出目标缓存）。 */
    public get materialShaderContext(): MaterialShaderContext {
        const colorManagement = this.effectiveColorManagement;
        const encodeOutput = this.materialEncodesOutput;
        const cached = this._materialShaderContextCache;
        if (cached
            && cached.colorManagement === colorManagement
            && cached.encodeOutput === encodeOutput) {
            return cached.value;
        }
        const value: MaterialShaderContext = Object.freeze({
            colorManagement,
            encodeOutput,
        });
        this._materialShaderContextCache = {
            colorManagement,
            encodeOutput,
            value,
        };
        return value;
    }

    public get transformSystem(): TransformSystem { return this._transformSystem; }

    public get animationSystem(): AnimationSystem { return this._animationSystem; }

    public get attachmentSystem(): AttachmentSystem { return this._attachmentSystem; }

    public get particleSystem(): ParticleSystem { return this._particleSystem; }

    public get systems(): AbstractSystem[] {
        return this._systems;
    }

    private registerSystem<S extends AbstractSystem>(system: S): S {
        if (this._systems.some(s => s.type === system.type)) {
            console.warn(`系统 ${system.type} 已注册`);
            return system;
        }

        this._systems.push(system);
        this._systems.sort((a, b) => a.priority - b.priority);
        return system;
    }

    public updatePixelRect(targetWidth: number, targetHeight: number): Viewport {
        let px = Math.round(this._x * targetWidth);
        let py = Math.round(this._y * targetHeight);
        let pw = Math.round(this._width * targetWidth);
        let ph = Math.round(this._height * targetHeight);

        px = Math.max(0, px);
        py = Math.max(0, py);
        pw = Math.max(0, pw);
        ph = Math.max(0, ph);

        const maxRight = targetWidth;
        const maxBottom = targetHeight;
        const actualRight = Math.min(px + pw, maxRight);
        const actualBottom = Math.min(py + ph, maxBottom);

        pw = actualRight - px;
        ph = actualBottom - py;

        this._pX = px;
        this._pY = py;
        this._pWidth = pw;
        this._pHeight = ph;
        return this;
    }

    /**
     * 按渲染目标的设备像素尺寸刷新画布视口的像素矩形。
     * 由 Engine 在每帧收集命令前统一调用，避免 ClearPass(priority 0)
     * 读到 RenderSystem(GeometryPass 内) 上一帧写下的旧值。
     * RenderTarget 视口使用自身尺寸，不参与该计算。
     */
    public syncPixelRect(targetWidth: number, targetHeight: number): void {
        if (this.renderTarget) return;
        this.updatePixelRect(targetWidth, targetHeight);
    }

    public setAllClearMode(mode: ATTACHMENT_LOAD_OP): void {
        this.clearOptions.colorLoadOp = mode;
        this.clearOptions.depthLoadOp = mode;
        this.clearOptions.stencilLoadOp = mode;
    }

    public addPass(pass: RenderPass): this {
        for (let i = 0; i < this._passes.length; i++) {
            const existing = this._passes[i];
            if (existing.priority === pass.priority) {
                if (existing.id === pass.id) return this;
                existing.destroy();
                this._passes[i] = pass;
                return this;
            }
        }
        this._passes.push(pass);
        this._passes.sort((a, b) => a.priority - b.priority);
        return this;
    }

    /**
     * 移除指定名称的 Pass。
     * @param destroy 是否同时销毁 Pass 持有的 GPU 资源（默认 true，避免泄漏；
     *                如需移除后复用同一实例，请显式传 false）
     */
    public removePass(name: string, destroy = true): this {
        const idx = this._passes.findIndex(p => p.name === name);
        if (idx === -1) return this;
        const [removed] = this._passes.splice(idx, 1);
        if (destroy) removed.destroy();
        return this;
    }

    public get passes(): ReadonlyArray<RenderPass> { return [...this._passes]; }

    public update(delta: number, frameId?: number): void {
        this._systems.forEach(system => {
            if (system.update) {
                system.update(delta, this.scene.rootEntities, frameId);
            }
        });
    }

    // ---------- 拾取（ADR-0004 §7） ----------

    /**
     * 由 NDC 构造世界空间射线。
     *
     * NDC 约定：`x/y ∈ [-1, 1]`，原点在视口中心，**+y 向上**（与 three.js 一致）；
     * 深度域 `[0, 1]`（WebGPU）。近/远平面分别经 `inverseProjection` 与 `inverseView`
     * 变换 —— `Algebra.TransformVecByMat44` 内含透视除法，正好用于 NDC→view。
     */
    public createRay(ndcX: number, ndcY: number, outOrigin: Vector3, outDirection: Vector3): void {
        const camera = this.camera.getComponent<AbstractCameraComponent>(COMPONENT_TYPE.CAMERA);
        if (!camera) {
            console.warn('[Viewport] createRay 需要相机组件');
            outOrigin.x = 0; outOrigin.y = 0; outOrigin.z = 0;
            outDirection.x = 0; outDirection.y = 0; outDirection.z = -1;
            return;
        }
        // 幂等：矩阵已是最新时直接返回，这里只保证"用户点击那一刻"矩阵可用
        camera.updateMatrices();

        _pickNearView.x = ndcX; _pickNearView.y = ndcY; _pickNearView.z = 0;
        _pickFarView.x = ndcX; _pickFarView.y = ndcY; _pickFarView.z = 1;

        Algebra.TransformVecByMat44(_pickNearView, camera.inverseProjectionMatrix, _pickNearView);
        Algebra.TransformVecByMat44(_pickFarView, camera.inverseProjectionMatrix, _pickFarView);
        Algebra.TransformVecByMat44(_pickNearView, camera.inverseViewMatrix, _pickNearWorld);
        Algebra.TransformVecByMat44(_pickFarView, camera.inverseViewMatrix, _pickFarWorld);

        outOrigin.x = _pickNearWorld.x;
        outOrigin.y = _pickNearWorld.y;
        outOrigin.z = _pickNearWorld.z;

        outDirection.x = _pickFarWorld.x - _pickNearWorld.x;
        outDirection.y = _pickFarWorld.y - _pickNearWorld.y;
        outDirection.z = _pickFarWorld.z - _pickNearWorld.z;
        Algebra.Normalized(outDirection, outDirection);
    }

    /**
     * 射线拾取（ADR-0004 §7）。
     *
     * - **不依赖**空间索引：有索引时用 `raycast` 粗筛，无索引时遍历场景，两条路径结果一致；
     * - 默认包围球判定；`precise` 走三角级（仅 `AbstractIndexedGeometry`）；
     * - 实例批逐实例判定并返回 `instanceIndex`；
     * - `visible = false`（= `enabled = false`）的组件与 `entity.enabled = false` 的子树不参与拾取；
     * - 视锥外的物体**可以**被拾取（射线本来就会打到背后），与 three.js 一致。
     */
    public pick(ndcX: number, ndcY: number, options: PickOptions = {}): PickResult | null {
        Stats.frameAccumulate(RENDER_STATS_TYPE.PICK_RAYS);
        this.createRay(ndcX, ndcY, _pickOrigin, _pickDirection);
        _pickRay.set(_pickOrigin, _pickDirection, 0, Infinity);

        const types = options.componentTypes ?? DEFAULT_PICK_TYPES;
        const precise = options.precise === true;
        const includeInstances = options.includeInstances !== false;

        // ---- 1) 候选集：有索引走索引，无索引线性遍历（结果必须一致）----
        _pickCandidates.length = 0;
        const index = this.scene.spatialIndex;
        if (index) {
            index.refresh();
            _pickRayHits.length = 0;
            index.raycast(_pickRay, _pickRayHits);
            for (let i = 0; i < _pickRayHits.length; i++) {
                const component = _pickRayHits[i].component;
                if (types.indexOf(component.type) !== -1) _pickCandidates.push(component);
            }
        } else {
            this._collectPickCandidates(this.scene.rootEntities, types);
        }

        // ---- 2) 窄相位 ----
        let bestDistance = Infinity;
        let bestComponent: GraphicComponent | null = null;
        let bestInstance = -1;

        for (let c = 0; c < _pickCandidates.length; c++) {
            const component = _pickCandidates[c];
            const entity = component.entity;
            if (!entity || !entity.enabled || !component.enabled) continue;

            const transform = entity.transformComponent;
            const renderable = component.renderable;

            // 批整体粗筛（聚合包围球，与剔除口径一致）
            Algebra.TransformSphereByMat44(component.localBoundingSphere, transform.worldMatrix, _pickSphere);
            let elements = _pickSphere.elements;
            const batchT = raySphereAt(_pickRay, elements[0], elements[1], elements[2], elements[3]);
            if (batchT < 0) continue;

            let candidateDistance = -1;
            let candidateInstance = -1;

            if (includeInstances && renderable.isInstanced) {
                const buffer = (component as unknown as InstancedMeshComponent).instanceBuffer;
                const instanceCount = buffer ? buffer.count : 0;
                const localSphere = renderable.boundingSphere;
                for (let i = 0; i < instanceCount; i++) {
                    buffer.getMatrixAt(i, _pickInstanceMatrix);
                    Algebra.MultiplyMat44(transform.worldMatrix, _pickInstanceMatrix, _pickInstanceWorld);
                    Algebra.TransformSphereByMat44(localSphere, _pickInstanceWorld, _pickSphere);
                    elements = _pickSphere.elements;
                    const t = raySphereAt(_pickRay, elements[0], elements[1], elements[2], elements[3]);
                    if (t >= 0 && (candidateDistance < 0 || t < candidateDistance)) {
                        candidateDistance = t;
                        candidateInstance = i;
                    }
                }
                if (candidateDistance < 0) continue;
            } else {
                candidateDistance = batchT;
            }

            // 三角级精确（仅非实例化；蒙皮 / morph 是 CPU bind-pose 位置，结果近似）
            if (precise && !renderable.isInstanced) {
                const triangleT = this._pickTriangles(renderable, transform.worldMatrix);
                if (triangleT < 0) continue;
                candidateDistance = triangleT;
            }

            if (candidateDistance < bestDistance) {
                bestDistance = candidateDistance;
                bestComponent = component;
                bestInstance = candidateInstance;
            }
        }

        if (!bestComponent) return null;

        _pickRay.getPointAt(bestDistance, _pickHitPoint);
        const result: PickResult = {
            entity: bestComponent.entity!,
            component: bestComponent,
            distance: bestDistance,
            point: new Vector3(_pickHitPoint.x, _pickHitPoint.y, _pickHitPoint.z),
        };
        if (bestInstance >= 0) result.instanceIndex = bestInstance;
        return result;
    }

    /** 遍历场景收集候选（无空间索引时的兜底路径；结果必须与索引路径一致） */
    private _collectPickCandidates(entities: Entity[], types: COMPONENT_TYPE[]): void {
        for (let i = 0; i < entities.length; i++) {
            const entity = entities[i];
            if (!entity.enabled) continue;
            for (let t = 0; t < types.length; t++) {
                const component = entity.getComponent<GraphicComponent>(types[t]);
                if (component && component.enabled) _pickCandidates.push(component);
            }
            this._collectPickCandidates(entity.children, types);
        }
    }

    /**
     * 三角级拾取：把顶点逐个变换到世界空间后做 Möller–Trumbore。
     *
     * 不用"把射线变换到局部空间"是为了对实例批/非均匀缩放都保持正确；
     * 代价是每个三角形 3 次矩阵变换 —— 因此 `precise` 只适合用户点击这类低频调用。
     */
    private _pickTriangles(renderable: RenderableGeometry, worldMatrix: Matrix44): number {
        const positions = (renderable as unknown as { positions?: Float32Array }).positions;
        if (!positions) return -1;
        const indices = (renderable as unknown as { indices?: Uint16Array | Uint32Array }).indices;

        const vertexCount = Math.floor(positions.length / 3);
        const indexCount = indices ? indices.length : vertexCount;
        let best = -1;

        for (let i = 0; i + 2 < indexCount; i += 3) {
            const ia = indices ? indices[i] : i;
            const ib = indices ? indices[i + 1] : i + 1;
            const ic = indices ? indices[i + 2] : i + 2;

            this._readVertex(positions, ia, _pickVertexA);
            this._readVertex(positions, ib, _pickVertexB);
            this._readVertex(positions, ic, _pickVertexC);
            Algebra.TransformVecByMat44(_pickVertexA, worldMatrix, _pickVertexA);
            Algebra.TransformVecByMat44(_pickVertexB, worldMatrix, _pickVertexB);
            Algebra.TransformVecByMat44(_pickVertexC, worldMatrix, _pickVertexC);

            Stats.frameAccumulate(RENDER_STATS_TYPE.PICK_TRIANGLE_TESTS);
            const t = rayTriangleAt(
                _pickRay,
                _pickVertexA.x, _pickVertexA.y, _pickVertexA.z,
                _pickVertexB.x, _pickVertexB.y, _pickVertexB.z,
                _pickVertexC.x, _pickVertexC.y, _pickVertexC.z
            );
            if (t >= 0 && (best < 0 || t < best)) best = t;
        }
        return best;
    }

    private _readVertex(positions: Float32Array, index: number, out: Vector3): void {
        const offset = index * 3;
        out.x = positions[offset];
        out.y = positions[offset + 1];
        out.z = positions[offset + 2];
    }

    public destroy(): void {
        this._systems.forEach(sys => sys.destroy());
        this._passes.forEach(p => p.destroy?.());
        this._passes = [];
        this._sceneTarget?.destroy();
        this._sceneTarget = null;
        // 共享目标由 Engine 拥有，Viewport 只释放引用。
        this._sharedSceneTarget = null;
        this._sharedSceneOutputOwner = false;
        this._effectiveColorManagementCache = null;
        this._materialShaderContextCache = null;
    }
}