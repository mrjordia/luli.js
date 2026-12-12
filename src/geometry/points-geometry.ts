import { AbstractIndexedGeometry, AbstractIndexedGeometryConfig } from "./abstract-indexed-geometry";
import { Geometry } from '../math/geometry';
import { Vector3 } from '../math/vector3';
import { VERTEX_FORMAT, VERTEX_STEP_MODE } from "../constant";
import { COLOR_SPACE } from '../color/color-space';

/**
 * 点集几何体配置。
 * @group 几何
 */
export interface PointsGeometryConfig extends AbstractIndexedGeometryConfig {
    positions: Float32Array;
    colors?: Float32Array;
    /** 实例颜色输入空间；默认 SRGB。 */
    colorsColorSpace?: COLOR_SPACE;
    sizes?: Float32Array;
    uvs?: Float32Array;
}

/**
 * 点渲染几何体：一个 billboard quad + 逐实例属性（位置/颜色/尺寸/UV rect）。
 *
 * 使用约束：
 *  - 实例容量在构造时由 `positions` 长度决定，缓冲大小固定，运行期不可扩容；
 *  - `updateInstancePositions/Colors/Sizes/Uvs` 是全量写入，数据长度必须与容量严格一致；
 *  - 需要减少参与绘制的数量时使用 `updateInstanceCount()`（不影响容量与布局）。
 *
 * 顶点槽位顺序（0 位置 / 1 UV / 2 实例位置 / 3 实例颜色 / 4 实例尺寸 / 5 实例 UV）
 * 必须与 `initWebGPUBuffers()` 的 addEntry 顺序、points 着色器入参保持一致。
 */
export class PointsGeometry extends AbstractIndexedGeometry {
    // 注意：点渲染是特化布局——quad 顶点属性与实例属性复用 1-5 号 location，
    // 故意不复用 VERTEX_ATTRIBUTE_LOCATION 预算；新增通用组件请使用该枚举。
    public static readonly UV_LOCATION = 1;
    public static readonly UV_LOCATION_KEY = 'uvLocation';
    public static readonly INSTANCE_POSITION_LOCATION = 2;
    public static readonly INSTANCE_POSITION_LOCATION_KEY = 'instancePositionLocation';
    public static readonly INSTANCE_COLOR_LOCATION = 3;
    public static readonly INSTANCE_COLOR_LOCATION_KEY = 'instanceColorLocation';
    public static readonly INSTANCE_SIZE_LOCATION = 4;
    public static readonly INSTANCE_SIZE_LOCATION_KEY = 'instanceSizeLocation';
    public static readonly INSTANCE_UV_LOCATION = 5;
    public static readonly INSTANCE_UV_LOCATION_KEY = 'instanceUvLocation';

    private static readonly QUAD_VERTICES = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0,]);
    private static readonly QUAD_UVS = new Float32Array([1, 1, 0, 1, 1, 0, 0, 0,]);
    private static readonly QUAD_INDICES = new Uint16Array([0, 1, 2, 2, 1, 3]);

    public readonly quadIndexCount = 6;

    // 顶点输入槽位顺序（与 initWebGPUBuffers 中 addEntry 的调用顺序严格一致）：
    //   0 = quad 位置（基类）、1 = quad UV、
    //   2 = 实例位置、3 = 实例颜色、4 = 实例尺寸、5 = 实例 UV。
    // 逐帧更新必须使用这些槽位；写错一格会把数据写进相邻缓冲（历史 regression）。
    private static readonly INSTANCE_POSITION_SLOT = 2;
    private static readonly INSTANCE_COLOR_SLOT = 3;
    private static readonly INSTANCE_SIZE_SLOT = 4;
    private static readonly INSTANCE_UV_SLOT = 5;

    protected _instancePositions!: Float32Array;
    protected _instanceColors?: Float32Array;
    protected _instanceSizes?: Float32Array;
    protected _instanceUvs?: Float32Array;
    protected _uvs!: Float32Array;

    constructor(config: Partial<PointsGeometryConfig>) {
        super(config);
    }

    /**
     * 实例容量（缓冲大小在构造时固定，运行期不可扩容）。
     * 由构造传入的 positions 长度决定；需要更多实例请创建新的几何体。
     */
    public get capacity(): number {
        return this._instancePositions ? this._instancePositions.length / 3 : 0;
    }

    public get colorsColorSpace(): COLOR_SPACE {
        return (this._config as PointsGeometryConfig).colorsColorSpace ?? COLOR_SPACE.SRGB;
    }

    public get instanceColorSpace(): COLOR_SPACE {
        return this.colorsColorSpace;
    }

    public get hasInstanceColor(): boolean {
        return true;
    }

    protected generateData(): void {
        const cfg = this._config as PointsGeometryConfig;

        this._positions = PointsGeometry.QUAD_VERTICES;
        this._uvs = PointsGeometry.QUAD_UVS;
        this._indices = PointsGeometry.QUAD_INDICES;

        if (cfg.positions.length % 3 !== 0) {
            throw new RangeError(
                `PointsGeometry: positions 长度 ${cfg.positions.length} 不是 3 的倍数`
            );
        }

        this._instancePositions = cfg.positions;
        this.instanceCount = this._instancePositions.length / 3;

        if (cfg.colors) {
            this._assertInstanceAttribute('colors', cfg.colors, 4);
            this._instanceColors = cfg.colors;
        } else {
            this._instanceColors = new Float32Array(this.instanceCount * 4);
            for (let i = 0; i < this.instanceCount; i++) {
                const o = i * 4;
                this._instanceColors[o] = 1;
                this._instanceColors[o + 1] = 1;
                this._instanceColors[o + 2] = 1;
                this._instanceColors[o + 3] = 1;
            }
        }

        if (cfg.sizes) {
            this._assertInstanceAttribute('sizes', cfg.sizes, 1);
            this._instanceSizes = cfg.sizes;
        } else {
            this._instanceSizes = new Float32Array(this.instanceCount);
            this._instanceSizes.fill(1.0);
        }

        if (cfg.uvs) {
            this._assertInstanceAttribute('uvs', cfg.uvs, 4);
            this._instanceUvs = cfg.uvs;
        } else {
            this._instanceUvs = new Float32Array(this.instanceCount * 4);
            for (let i = 0; i < this.instanceCount; i++) {
                const o = i * 4;
                this._instanceUvs[o] = 1;
                this._instanceUvs[o + 1] = 1;
                this._instanceUvs[o + 2] = 0;
                this._instanceUvs[o + 3] = 0;
            }
        }
    }

    protected updateSize(): void {
        const active = this._activeInstancePositions();
        Geometry.computeAabbFromPositions(active, this.aabb);
        Geometry.computeBoundingSphereFromPositions(active, this.boundingSphere);
    }

    /** 按逻辑实例数截取位置数据（0 个实例时退化为原点包围体，不会读到脏数据） */
    private _activeInstancePositions(): Float32Array {
        const count = Math.min(Math.max(0, Math.floor(this.instanceCount) || 0), this.capacity);
        return this._instancePositions.subarray(0, count * 3);
    }

    /** 校验实例属性长度：缓冲大小在构造期固定，全量写入必须与容量严格一致 */
    private _assertInstanceAttribute(name: string, data: Float32Array, components: number): void {
        const expected = this.capacity * components;
        if (data.length !== expected) {
            throw new RangeError(
                `PointsGeometry: ${name} 长度 ${data.length} 与实例容量 ${this.capacity}×${components} 不一致`
            );
        }
    }

    public initWebGPUBuffers(): void {
        if (this.initialized) return;
        super.initWebGPUBuffers();

        this._vertexInputBundle.addEntry(
            {
                stepMode: VERTEX_STEP_MODE.VERTEX,
                arrayStride: 8,
                attributes: [{ shaderLocation: PointsGeometry.UV_LOCATION, offset: 0, format: VERTEX_FORMAT.FLOAT32X2 }]
            },
            this._uvs,
            GPUBufferUsage.VERTEX
        );

        this._vertexInputBundle.addEntry(
            {
                stepMode: VERTEX_STEP_MODE.INSTANCE,
                arrayStride: 12,
                attributes: [{ shaderLocation: PointsGeometry.INSTANCE_POSITION_LOCATION, offset: 0, format: VERTEX_FORMAT.FLOAT32X3 }]
            },
            this._instancePositions,
            GPUBufferUsage.VERTEX
        );

        if (this._instanceColors) {
            this._vertexInputBundle.addEntry(
                {
                    stepMode: VERTEX_STEP_MODE.INSTANCE,
                    arrayStride: 16,
                    attributes: [{ shaderLocation: PointsGeometry.INSTANCE_COLOR_LOCATION, offset: 0, format: VERTEX_FORMAT.FLOAT32X4 }]
                },
                this._instanceColors,
                GPUBufferUsage.VERTEX
            );
        }

        if (this._instanceSizes) {
            this._vertexInputBundle.addEntry(
                {
                    stepMode: VERTEX_STEP_MODE.INSTANCE,
                    arrayStride: 4,
                    attributes: [{ shaderLocation: PointsGeometry.INSTANCE_SIZE_LOCATION, offset: 0, format: VERTEX_FORMAT.FLOAT32 }]
                },
                this._instanceSizes,
                GPUBufferUsage.VERTEX
            );
        }

        if (this._instanceUvs) {
            this._vertexInputBundle.addEntry(
                {
                    stepMode: VERTEX_STEP_MODE.INSTANCE,
                    arrayStride: 16,
                    attributes: [{ shaderLocation: PointsGeometry.INSTANCE_UV_LOCATION, offset: 0, format: VERTEX_FORMAT.FLOAT32X4 }]
                },
                this._instanceUvs,
                GPUBufferUsage.VERTEX
            );
        }
    }

    public updateInstancePositions(data: Float32Array): void {
        this._assertInstanceAttribute('positions', data, 3);
        this._instancePositions = data;
        this._vertexInputBundle.update(PointsGeometry.INSTANCE_POSITION_SLOT, data);
        this.updateSize();
    }

    public updateInstanceColors(data: Float32Array): void {
        if (!this._instanceColors) return;
        this._assertInstanceAttribute('colors', data, 4);
        this._instanceColors = data;
        this._vertexInputBundle.update(PointsGeometry.INSTANCE_COLOR_SLOT, data);
    }

    public updateInstanceSizes(data: Float32Array): void {
        if (!this._instanceSizes) return;
        this._assertInstanceAttribute('sizes', data, 1);
        this._instanceSizes = data;
        this._vertexInputBundle.update(PointsGeometry.INSTANCE_SIZE_SLOT, data);
    }

    public updateInstanceUvs(data: Float32Array): void {
        if (!this._instanceUvs) return;
        this._assertInstanceAttribute('uvs', data, 4);
        this._instanceUvs = data;
        this._vertexInputBundle.update(PointsGeometry.INSTANCE_UV_SLOT, data);
    }

    /**
     * 设置参与绘制的实例数量（逻辑计数，不改变缓冲容量）。
     * 容量由构造时的 positions 长度决定；数量变化会同步刷新包围体。
     */
    public updateInstanceCount(count: number): void {
        if (!Number.isFinite(count)) {
            throw new TypeError(`PointsGeometry: 实例数必须是有限数值，收到 ${count}`);
        }
        const next = Math.floor(count);
        if (next < 0 || next > this.capacity) {
            throw new RangeError(
                `PointsGeometry: 实例数 ${count} 超出有效范围 [0, ${this.capacity}]`
            );
        }
        if (next === this.instanceCount) return;
        this.instanceCount = next;
        this.updateSize();
    }

    /**
     * 读取指定实例（点）的模型空间位置。
     *
     * @remarks
     * 供射线拾取等 CPU 侧查询使用：`positions` 是 quad 顶点（固定 4 个），
     * 真实点位在实例属性里，必须通过本方法读取。
     * @param index 实例下标
     * @param out 输出向量
     * @returns 下标有效时写入 `out` 并返回 `true`
     */
    public getInstancePositionAt(index: number, out: Vector3): boolean {
        if (!this._instancePositions) return false;
        if (index < 0 || index >= this.instanceCount) return false;
        const offset = index * 3;
        out.x = this._instancePositions[offset];
        out.y = this._instancePositions[offset + 1];
        out.z = this._instancePositions[offset + 2];
        return true;
    }

    /**
     * 读取指定实例的尺寸倍数（对应着色器中的 `instanceSize`）。
     * @param index 实例下标
     * @returns 尺寸倍数；下标无效时为 `1`
     */
    public getInstanceSizeAt(index: number): number {
        if (!this._instanceSizes) return 1;
        if (index < 0 || index >= this.instanceCount) return 1;
        return this._instanceSizes[index];
    }

    public destroy(): void {
        super.destroy();
        this._instancePositions = null!;
        this._instanceColors = undefined;
        this._instanceSizes = undefined;
        this._instanceUvs = undefined;
    }
}