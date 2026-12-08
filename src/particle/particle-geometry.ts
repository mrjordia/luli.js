import { AbstractIndexedGeometry, AbstractIndexedGeometryConfig } from '../geometry/abstract-indexed-geometry';
import { Geometry } from '../math/geometry';
import { VERTEX_FORMAT, VERTEX_STEP_MODE } from '../constant';
import {
    createParticleInstanceLayout,
    PARTICLE_ATTRIBUTE_LOCATION,
    ParticleInstanceSource,
} from './particle-buffer';
import { COLOR_SPACE } from '../color/color-space';

/** billboard quad：XY 平面中心在原点，边长 1 */
const QUAD_VERTICES = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]);
const QUAD_UVS = new Float32Array([1, 1, 0, 1, 1, 0, 0, 0]);
const QUAD_INDICES = new Uint16Array([0, 1, 2, 2, 1, 3]);

/**
 * 粒子几何体：一个共享的 billboard quad + 一个外部持有的动态实例槽。
 *
 * 与 PointsGeometry 的区别：
 *  - 实例缓冲由 `ParticleBuffer` 持有，容量可增长；扩容只替换 GPUBuffer，布局不变；
 *  - 渲染路径完全使用模块级静态常量，不依赖 `generateData()` 写入的实例字段，
 *    避免 class-field 语义差异（Babel 丢弃声明字段 / tsc define 语义重置）导致的问题。
 * @group 粒子
 */
export class ParticleGeometry extends AbstractIndexedGeometry {
    /** 实例属性 location 集合（`PARTICLE_ATTRIBUTE_LOCATION`）。 */
    public static readonly LOCATION = PARTICLE_ATTRIBUTE_LOCATION;

    private _buffer!: ParticleInstanceSource;

    /**
     * @param buffer 借用的实例数据源（生命周期由发射器 / 组件管理）
     * @param config 几何体配置（可覆盖 `deferWebGPUInit` 等）
     */
    constructor(buffer: ParticleInstanceSource, config: Partial<AbstractIndexedGeometryConfig> = {}) {
        // 实例缓冲需要在 super() 之后绑定，因此强制延迟 GPU 初始化
        super({ ...config, deferWebGPUInit: true });
        this._buffer = buffer;
        if (!config.deferWebGPUInit) this.initWebGPUBuffers();
        this.syncInstanceCount();
    }

    /** 本几何体借用的实例数据源（生命周期由发射器/组件管理） */
    public get buffer(): ParticleInstanceSource {
        return this._buffer;
    }

    /** 粒子实例颜色默认按 sRGB 作者空间。 */
    public get instanceColorSpace(): COLOR_SPACE {
        return COLOR_SPACE.SRGB;
    }

    /** 恒为 `true`（粒子实例带颜色）。 */
    public get hasInstanceColor(): boolean {
        return true;
    }

    /** billboard quad 的索引数量（6）。 */
    public get quadIndexCount(): number {
        return QUAD_INDICES.length;
    }

    /** 填充基类所需的顶点 / 索引数组（渲染不依赖，仅用于顶点数 / 索引访问器）。 */
    protected generateData(): void {
        // 以下赋值仅服务于基类的 vertexCount/indices 访问器；
        // 渲染路径使用 QUAD_* 常量，因此即使字段被后续初始化覆盖也不影响绘制。
        this._positions = QUAD_VERTICES;
        this._indices = QUAD_INDICES;
    }

    /** 由 quad 顶点计算本地包围盒与包围球。 */
    protected updateSize(): void {
        Geometry.computeAabbFromPositions(QUAD_VERTICES, this.aabb);
        Geometry.computeBoundingSphereFromPositions(QUAD_VERTICES, this.boundingSphere);
    }

    /** 初始化 GPU 顶点 / 索引缓冲与动态实例槽（幂等）。 */
    public initWebGPUBuffers(): void {
        if (this.initialized) return;

        this._vertexInputBundle.addEntry({
            stepMode: VERTEX_STEP_MODE.VERTEX,
            arrayStride: 12,
            attributes: [{
                shaderLocation: PARTICLE_ATTRIBUTE_LOCATION.QUAD_POSITION,
                offset: 0,
                format: VERTEX_FORMAT.FLOAT32X3,
            }],
        }, QUAD_VERTICES, GPUBufferUsage.VERTEX);

        this._vertexInputBundle.addEntry({
            stepMode: VERTEX_STEP_MODE.VERTEX,
            arrayStride: 8,
            attributes: [{
                shaderLocation: PARTICLE_ATTRIBUTE_LOCATION.QUAD_UV,
                offset: 0,
                format: VERTEX_FORMAT.FLOAT32X2,
            }],
        }, QUAD_UVS, GPUBufferUsage.VERTEX);

        this._vertexInputBundle.setIndex(QUAD_INDICES);
        this._vertexInputBundle.addDynamicEntry(
            createParticleInstanceLayout(),
            () => this._buffer.getSource()
        );

        this._initialized = true;
        this.invalidatePipelineSignature();
        this.syncInstanceCount();
    }

    /** 把逻辑数量同步到 RenderableGeometry.instanceCount（渲染前调用） */
    public syncInstanceCount(): void {
        this.instanceCount = this._buffer ? this._buffer.count : 0;
    }

    /** 释放几何体缓冲并把实例数量归零。 */
    public destroy(): void {
        super.destroy();
        this.instanceCount = 0;
    }
}
