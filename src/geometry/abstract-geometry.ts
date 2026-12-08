import { UUIDGenerator } from "../util/uuid";
import { Sphere } from "../math/sphere";
import { Aabb } from '../math/aabb';
import { VertexInputBundle, VertexBuffer } from "./vertex-input-bundle";
import { RenderableGeometry } from "./renderable-geometry";
import { VERTEX_ATTRIBUTE_LOCATION, VERTEX_FORMAT, VERTEX_STEP_MODE } from "../constant";

/**
 * 几何体基础配置。
 * @group 几何
 */
export interface AbstractGeometryConfig {
    name: string;
    /**
     * 是否延迟创建 GPU 顶点/索引缓冲。
     * 批量资源导入时可先完成全部 CPU 数据准备，再统一调用 initWebGPUBuffers()。
     */
    deferWebGPUInit?: boolean;
}

/**
 * 抽象几何体：只描述顶点/索引数据与几何特征，不承载任何"每次绘制"的运行时状态。
 * 实现 {@link RenderableGeometry}，可直接作为一次 draw 的顶点输入源；
 * 实例化场景由"几何体 + 实例缓冲"的组合对象同样满足该契约，几何体因此保持可共享。
 */
export abstract class AbstractGeometry implements RenderableGeometry {
    public readonly id: string = UUIDGenerator.generate();
    public instanceCount: number = 1;

    public readonly boundingSphere = new Sphere(0, 0, 0, 0);

    protected _positions!: Float32Array;
    protected _initialized = false;
    protected readonly _vertexInputBundle = new VertexInputBundle();
    protected _vertexBuffers: Array<VertexBuffer> = [];
    protected _config: AbstractGeometryConfig;
    /** 顶点布局签名缓存（管线键），initWebGPUBuffers 后固定 */
    private _pipelineSignature: string | null = null;

    public readonly aabb = new Aabb(0, 0, 0, 0, 0, 0);

    constructor(config: Partial<AbstractGeometryConfig> = {}) {
        this._config = {
            name: '',
            deferWebGPUInit: false,
            ...config
        };

        this.generateData();
        if (!this._config.deferWebGPUInit) {
            this.initWebGPUBuffers();
        }
        this.updateSize();
    }

    protected abstract updateSize(): void;
    protected abstract generateData(): void;

    protected get config(): AbstractGeometryConfig {
        return this._config;
    }

    public static readonly POSITION_LOCATION = VERTEX_ATTRIBUTE_LOCATION.POSITION;
    public static readonly POSITION_LOCATION_KEY = 'positionLocation';

    public get vertexCount(): number {
        return this._positions.length / 3;
    }

    /** 是否为蒙皮网格几何体（携带骨骼索引/权重） */
    public get isSkinned(): boolean {
        return false;
    }

    /** 是否携带切线数据；非网格几何体固定为 false（网格几何体按实际数据覆盖） */
    public get hasTangents(): boolean {
        return false;
    }

    /** 是否携带每顶点颜色；非网格几何体固定为 false（网格几何体按实际数据覆盖） */
    public get hasVertexColors(): boolean {
        return false;
    }

    /** 是否携带每实例颜色；几何体本身不承载实例状态，固定为 false */
    public get hasInstanceColor(): boolean {
        return false;
    }

    /**
     * 是否通过实例缓冲扩展出多个实例。
     * 几何体本身始终代表可共享的模型资产，因此默认 false；
     * 实例化由"几何体 + 实例缓冲"的组合对象声明，而不是几何体自身。
     */
    public get isInstanced(): boolean {
        return false;
    }

    /** 是否包含 morph target；非网格几何体固定为 0 */
    public get morphTargetCount(): number {
        return 0;
    }

    /** 应用 morph 权重；非网格几何体为空操作 */
    public applyMorphWeights(_weights: ArrayLike<number>): void { }

    public get name(): string {
        return this._config.name;
    }

    public get initialized(): boolean { return this._initialized; }

    public get positions() { return this._positions; }

    public get vertexBuffers(): VertexBuffer[] {
        return this._vertexInputBundle.getVertexBuffers();
    }

    /**
     * 顶点输入布局签名，用于管线缓存键。
     * 布局在 initWebGPUBuffers 之后不再变化，缓存可避免每帧每个 draw 重建字符串。
     */
    public getPipelineSignature(): string {
        if (this._pipelineSignature === null) {
            this._pipelineSignature = this._vertexInputBundle.getLayouts().map(layout => {
                const attributes = Array.from(layout.attributes)
                    .map(attr => `${attr.shaderLocation}-${attr.offset}-${attr.format}`)
                    .join(',');
                return `${layout.stepMode ?? 'vertex'}:${layout.arrayStride}:${attributes}`;
            }).join('|');
        }
        return this._pipelineSignature;
    }

    /** 把顶点 GPUBuffer 写入复用数组，避免每个 draw 生成临时对象/数组 */
    public gatherGPUBuffers(out: Array<GPUBuffer | undefined>): number {
        return this._vertexInputBundle.gatherGPUBuffers(out);
    }

    /** 顶点布局变化后调用（initWebGPUBuffers / 重新上传） */
    protected invalidatePipelineSignature(): void {
        this._pipelineSignature = null;
    }

    public initWebGPUBufferAsync(): void {
        this.initWebGPUBuffers();
    }

    public initWebGPUBuffers(): void {
        if (this.initialized) return;

        this._vertexInputBundle.addEntry({
            stepMode: VERTEX_STEP_MODE.VERTEX,
            arrayStride: 12,
            attributes: [{ shaderLocation: AbstractGeometry.POSITION_LOCATION, offset: 0, format: VERTEX_FORMAT.FLOAT32X3 }]
        }, this._positions, GPUBufferUsage.VERTEX);

        this._initialized = true;
        this.invalidatePipelineSignature();
    }

    public getVertexBufferLayouts(): GPUVertexBufferLayout[] {
        return this._vertexInputBundle.getLayouts();
    }

    /**
     * 创建可独立变形的几何体副本（morph 等实例级数据需要）。
     * 默认不支持克隆，返回 null。
     */
    public clone(): AbstractGeometry | null {
        return null;
    }

    public destroy(): void {
        this._vertexInputBundle.destroy();
        this._initialized = false;
        this.invalidatePipelineSignature();
    }

}