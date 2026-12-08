import { PASS_PRIORITY } from '../constant';
import { getGPUDevice } from '../core/gpu-device-provider';
import type { RenderCommandQueue } from '../core/render/render-command-queue';
import { GPUBindGroupLayoutResource } from '../core/resource/gpu-bind-group-layout-resource';
import { GPUBufferResource } from '../core/resource/gpu-buffer-resource';
import { GPUComputePipelineResource } from '../core/resource/gpu-compute-pipeline-resource';
import { GPUPipelineLayoutResource } from '../core/resource/gpu-pipeline-layout-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import { DynamicVertexInputSource } from '../geometry/vertex-input-bundle';
import { ShaderManager } from '../shader/shader-manager';
import { Nullable } from '../util/nullable';
import { ParticleInstanceSource } from './particle-buffer';
import { PARTICLE_EMITTER_SHAPE, ParticleEmitterConfig } from './particle-config';

/**
 * 每粒子状态字节数（pos(3) + vel(3) + age + life + rotation + angularSpeed + rand = 12 floats）。
 * @group 粒子
 */
export const PARTICLE_GPU_STATE_BYTES = 48;
/**
 * 每粒子渲染实例字节数（与 ParticleGeometry 布局一致）。
 * @group 粒子
 */
export const PARTICLE_GPU_INSTANCE_BYTES = 64;
/**
 * 计算着色器 workgroup 大小（与 `compute.wgsl` 的 `@workgroup_size` 一致）。
 * @group 粒子
 */
export const PARTICLE_GPU_WORKGROUP_SIZE = 64;
/**
 * 计算 uniform 的 float 数量（11 × vec4）。
 * @group 粒子
 */
export const PARTICLE_GPU_UNIFORM_FLOATS = 44;

/** 形状枚举 → 计算着色器使用的数值编码 */
function toShapeCode(shape: PARTICLE_EMITTER_SHAPE): number {
    switch (shape) {
        case PARTICLE_EMITTER_SHAPE.SPHERE:
            return 1;
        case PARTICLE_EMITTER_SHAPE.BOX:
            return 2;
        default:
            return 0;
    }
}

/**
 * GPU 粒子模拟器（固定池连续发射）。
 *
 * 设计：
 *  - 状态缓冲（storage）保存每粒子 pos/vel/age/life/rotation；实例缓冲（storage + vertex）
 *    由计算着色器直接写入，供渲染路径作为实例顶点槽读取；
 *  - 固定池：活跃槽位 `[0, activeCount)` 持续“寿命到期即重生”，等价于按
 *    `emissionRate × 平均寿命` 收敛的连续发射器；不支持 burst；
 *  - 无 atomics / 无 compaction / 无回读：`activeCount` 由 CPU 计算，几何体 instanceCount 精确；
 *  - 每帧一次 compute dispatch，`ParticleComputePass` 在几何 Pass 之前入队。
 *
 * 限制：仅 LOCAL 空间；仅 FIXED 包围体；设备丢失后状态归零（首帧自动重生）。
 * @group 粒子
 */
export class ParticleGpuSimulator implements ParticleInstanceSource {
    /** 名称（`<config.name>-gpu`）。 */
    public readonly name: string;
    /** 是否等待 ComputePass 提交（由 ParticleSystem 每帧置位） */
    public pendingDispatch = false;

    private readonly _config: ParticleEmitterConfig;
    private readonly _capacity: number;
    private readonly _uniformData = new Float32Array(PARTICLE_GPU_UNIFORM_FLOATS);
    private _activeCount: number;
    private _time = 0;
    private _destroyed = false;

    private _stateRes: Nullable<GPUBufferResource> = null;
    private _instanceRes: Nullable<GPUBufferResource> = null;
    private _uniformRes: Nullable<GPUBufferResource> = null;
    private _bindGroupLayoutRes: Nullable<GPUBindGroupLayoutResource> = null;
    private _pipelineLayoutRes: Nullable<GPUPipelineLayoutResource> = null;
    private _pipelineRes: Nullable<GPUComputePipelineResource> = null;
    private _bindGroup: Nullable<GPUBindGroup> = null;
    private _bindRevisions: [number, number, number] = [-1, -1, -1];

    /**
     * @param config 发射器配置（须已解析）
     * @param activeCount 初始活跃槽位数（会被钳制到 `[0, capacity]`）
     */
    constructor(config: ParticleEmitterConfig, activeCount: number) {
        this.name = `${config.name}-gpu`;
        this._config = config;
        this._capacity = Math.max(1, config.capacity);
        this._activeCount = Math.min(Math.max(0, Math.floor(activeCount)), this._capacity);
    }

    /** 参与绘制的实例数（固定池活跃槽位） */
    public get count(): number {
        return this._activeCount;
    }

    /** 活跃槽位数。 */
    public get activeCount(): number {
        return this._activeCount;
    }

    /** 固定池容量。 */
    public get capacity(): number {
        return this._capacity;
    }

    /** 模拟累计时间（秒）。 */
    public get time(): number {
        return this._time;
    }

    /** 是否已销毁。 */
    public get destroyed(): boolean {
        return this._destroyed;
    }

    /**
     * 设置活跃槽位数（钳制到 `[0, capacity]`）。
     * @param count 目标活跃数
     */
    public setActiveCount(count: number): void {
        this._activeCount = Math.min(Math.max(0, Math.floor(count)), this._capacity);
    }

    /** 顶点输入源：计算着色器写入的实例缓冲 */
    public getSource(): DynamicVertexInputSource {
        this._ensureResources();
        return {
            gpuBuffer: this._instanceRes!.buffer,
            byteLength: this._instanceRes!.size,
        };
    }

    /** 每帧由组件调用：推进时间并上传 uniform；真正的 dispatch 由 ComputePass 入队 */
    public update(delta: number): void {
        if (this._destroyed) return;
        let dt = Number.isFinite(delta) && delta > 0 ? delta : 0;
        dt = Math.min(dt, this._config.maxDelta);
        this._time += dt;
        this._ensureResources();
        this._ensureUpToDate();
        this._writeUniform(dt);
        this.pendingDispatch = true;
    }

    /** 由 ParticleComputePass 调用；返回是否成功入队 */
    public enqueueCompute(queue: RenderCommandQueue): boolean {
        if (this._destroyed || this._activeCount <= 0) {
            this.pendingDispatch = false;
            return false;
        }
        this._ensureResources();
        this._ensureUpToDate();
        queue.enqueueCompute({
            passPriority: PASS_PRIORITY.COMPUTE,
            pipeline: this._pipelineRes!.pipeline,
            bindGroup: this._bindGroup!,
            workgroupCountX: Math.ceil(this._activeCount / PARTICLE_GPU_WORKGROUP_SIZE),
            workgroupCountY: 1,
            workgroupCountZ: 1,
        });
        this.pendingDispatch = false;
        return true;
    }

    /**
     * uniform 布局（与 compute.wgsl 的 Params 对齐，11 × vec4）：
     *  [0] gravity.xyz + drag
     *  [1] direction.xyz + spread
     *  [2] startColor
     *  [3] endColor
     *  [4] shapeSize.xyz + shapeRadius
     *  [5] dt, time, activeCount, capacity
     *  [6] speedMin, speedMax, lifetimeMin, lifetimeMax
     *  [7] startSize, endSize, sizeVariance, rotationMin
     *  [8] rotationMax, angularSpeedMin, angularSpeedMax, sizeCurve
     *  [9] colorCurve, seed, shapeCode, atlasColumns
     *  [10] atlasRows, atlasFps, randomStartFrame, unused
     */
    private _writeUniform(dt: number): void {
        const c = this._config;
        const d = this._uniformData;
        const atlas = c.atlas;

        d[0] = c.gravity.x; d[1] = c.gravity.y; d[2] = c.gravity.z; d[3] = c.drag;
        d[4] = c.direction.x; d[5] = c.direction.y; d[6] = c.direction.z; d[7] = c.spread;
        d[8] = c.startColor.r; d[9] = c.startColor.g; d[10] = c.startColor.b; d[11] = c.startColor.a;
        d[12] = c.endColor.r; d[13] = c.endColor.g; d[14] = c.endColor.b; d[15] = c.endColor.a;
        d[16] = c.shapeSize.x; d[17] = c.shapeSize.y; d[18] = c.shapeSize.z; d[19] = c.shapeRadius;
        d[20] = dt; d[21] = this._time; d[22] = this._activeCount; d[23] = this._capacity;
        d[24] = c.speedMin; d[25] = c.speedMax; d[26] = c.lifetimeMin; d[27] = c.lifetimeMax;
        d[28] = c.startSize; d[29] = c.endSize; d[30] = c.sizeVariance; d[31] = c.rotationMin;
        d[32] = c.rotationMax; d[33] = c.angularSpeedMin; d[34] = c.angularSpeedMax; d[35] = c.sizeCurve;
        d[36] = c.colorCurve; d[37] = c.seed; d[38] = toShapeCode(c.shape);
        d[39] = atlas ? atlas.columns : 0;
        d[40] = atlas ? atlas.rows : 0;
        d[41] = atlas ? atlas.fps : 0;
        d[42] = atlas && atlas.randomStartFrame ? 1 : 0;
        d[43] = 0;

        this._uniformRes!.write(d, 0);
    }

    private _ensureResources(): void {
        if (this._destroyed) {
            throw new Error(`${this.name}: 已销毁，禁止创建 GPU 资源`);
        }
        if (this._pipelineRes) return;

        const device = getGPUDevice();
        this._stateRes = new GPUBufferResource({
            label: `${this.name}-state`,
            size: this._capacity * PARTICLE_GPU_STATE_BYTES,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
        });
        this._instanceRes = new GPUBufferResource({
            label: `${this.name}-instances`,
            size: this._capacity * PARTICLE_GPU_INSTANCE_BYTES,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
        });
        this._uniformRes = new GPUBufferResource({
            label: `${this.name}-uniform`,
            size: 256,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        });
        this._bindGroupLayoutRes = new GPUBindGroupLayoutResource({
            entries: [
                { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } },
                { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } },
                { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
            ],
        });
        this._pipelineLayoutRes = new GPUPipelineLayoutResource({
            bindGroupLayouts: [this._bindGroupLayoutRes.layout],
        });

        ShaderManager.initialize();
        const code = ShaderManager.get(['particle/compute']);
        const module = device.createShaderModule({ code });
        this._pipelineRes = new GPUComputePipelineResource({
            layout: this._pipelineLayoutRes.layout,
            compute: { module, entryPoint: 'computeMain' },
        }, { code, label: `${this.name}-compute` });
        this._createBindGroup();
    }

    /**
     * 设备丢失恢复后，ResourceManager 会重建 buffer/pipeline 并递增 revision；
     * 这里在首次使用前检测 revision 变化并重建 BindGroup（管线与布局自身已是新对象）。
     */
    private _ensureUpToDate(): void {
        if (!this._bindGroup) {
            this._createBindGroup();
            return;
        }
        if (this._bindRevisions[0] === this._stateRes!.revision &&
            this._bindRevisions[1] === this._instanceRes!.revision &&
            this._bindRevisions[2] === this._uniformRes!.revision) {
            return;
        }
        this._createBindGroup();
    }

    private _createBindGroup(): void {
        const device = getGPUDevice();
        this._bindGroup = device.createBindGroup({
            layout: this._bindGroupLayoutRes!.layout,
            entries: [
                { binding: 0, resource: { buffer: this._stateRes!.buffer } },
                { binding: 1, resource: { buffer: this._instanceRes!.buffer } },
                { binding: 2, resource: { buffer: this._uniformRes!.buffer } },
            ],
        });
        this._bindRevisions = [
            this._stateRes!.revision,
            this._instanceRes!.revision,
            this._uniformRes!.revision,
        ];
    }

    /** 销毁：释放全部 GPU 资源并把活跃数清零。 */
    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        this.pendingDispatch = false;
        this._activeCount = 0;

        const rm = ResourceManager.instance;
        if (this._bindGroupLayoutRes) { rm.release(this._bindGroupLayoutRes); this._bindGroupLayoutRes = null; }
        if (this._pipelineLayoutRes) { rm.release(this._pipelineLayoutRes); this._pipelineLayoutRes = null; }
        if (this._pipelineRes) { rm.release(this._pipelineRes); this._pipelineRes = null; }
        if (this._stateRes) { rm.release(this._stateRes); this._stateRes = null; }
        if (this._instanceRes) { rm.release(this._instanceRes); this._instanceRes = null; }
        if (this._uniformRes) { rm.release(this._uniformRes); this._uniformRes = null; }
        this._bindGroup = null;
    }
}
