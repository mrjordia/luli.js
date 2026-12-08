import { Stats } from '../util/stats';
import { VERTEX_ATTRIBUTE_LOCATION, VERTEX_FORMAT, VERTEX_STEP_MODE } from '../constant';
import { INSTANCING_STATS_TYPE } from './instance-stats';
import { GPUBufferResource } from '../core/resource/gpu-buffer-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import { Color4 } from '../math/color4';
import { Matrix44 } from '../math/matrix44';
import { DynamicVertexInputSource } from './vertex-input-bundle';
import { COLOR_SPACE } from '../color/color-space';

/** 每实例世界矩阵占用的 float 数量（mat4x4f = 4 × vec4f） */
export const INSTANCE_MATRIX_FLOATS = 16;
/** 每实例颜色占用的 float 数量（vec4f） */
export const INSTANCE_COLOR_FLOATS = 4;

/**
 * 实例属性在着色器中的占位符键。
 * 布局（InstanceBuffer）与着色器（材质 / 阴影 Pass）共用同一组键，避免字符串漂移。
 */
export const INSTANCE_SHADER_KEYS = {
    MATRIX_0: 'instanceMatrix0',
    MATRIX_1: 'instanceMatrix1',
    MATRIX_2: 'instanceMatrix2',
    MATRIX_3: 'instanceMatrix3',
    COLOR: 'instanceColor',
} as const;

/**
 * 实例缓冲配置（容量 / 步进布局等）。
 * @group 几何
 */
export interface InstanceBufferConfig {
    /** 初始容量（实例数），按 2 倍增长；默认 64，最小 1 */
    capacity?: number;
    /** 是否包含每实例颜色；决定 stride（64B / 80B），构造后不可更改 */
    withColor?: boolean;
    /** 每实例颜色输入空间；默认 SRGB。 */
    colorSpace?: COLOR_SPACE;
    /** 调试标签 */
    name?: string;
}

/**
 * 实例数据源（CPU InstanceBuffer 与 GPU 计算写入的实例缓冲共用）。
 * `InstanceBinding` 只依赖该最小契约，不感知数据是在 CPU 还是 GPU 侧生成。
 */
export interface InstanceSource {
    /** 有效实例数 */
    readonly count: number;
    /** 是否包含每实例颜色 */
    readonly withColor: boolean;
    /** 每实例颜色输入空间；默认 SRGB。 */
    readonly colorSpace?: COLOR_SPACE;
    /** 每实例字节数（64 / 80） */
    readonly strideBytes: number;
    /** 实例顶点布局 */
    getLayout(): GPUVertexBufferLayout;
    /** 顶点输入源（扩容/设备恢复后必须返回最新缓冲） */
    getSource(): DynamicVertexInputSource;
}

/** 构造实例槽顶点布局（CPU InstanceBuffer 与 GPU 网格粒子共用，保证管线签名一致） */
export function createInstanceLayout(withColor: boolean): GPUVertexBufferLayout {
    const attributes: GPUVertexAttribute[] = [
        { shaderLocation: VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_0, offset: 0, format: VERTEX_FORMAT.FLOAT32X4 },
        { shaderLocation: VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_1, offset: 16, format: VERTEX_FORMAT.FLOAT32X4 },
        { shaderLocation: VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_2, offset: 32, format: VERTEX_FORMAT.FLOAT32X4 },
        { shaderLocation: VERTEX_ATTRIBUTE_LOCATION.INSTANCE_MATRIX_3, offset: 48, format: VERTEX_FORMAT.FLOAT32X4 }
    ];
    if (withColor) {
        attributes.push({
            shaderLocation: VERTEX_ATTRIBUTE_LOCATION.INSTANCE_COLOR,
            offset: 64,
            format: VERTEX_FORMAT.FLOAT32X4
        });
    }
    return {
        stepMode: VERTEX_STEP_MODE.INSTANCE,
        arrayStride: (INSTANCE_MATRIX_FLOATS + (withColor ? INSTANCE_COLOR_FLOATS : 0)) * 4,
        attributes
    };
}

/**
 * 实例数据缓冲：持有"每实例矩阵（可选颜色）"的 CPU 后备数组及其 GPU 缓冲。
 *
 * 关键设计：
 *  - 后备数组同时作为 GPUBufferResource 的重建数据源：设备丢失恢复后自动回放当前内容，
 *    不会退回构造时的初始数据；
 *  - 容量按 2 倍增长，扩容时重建 GPU 缓冲并保留已有实例数据（布局不变，管线无需重建）；
 *  - 写入只累积脏区间，`flush()` 按区间提交，避免每帧全量上传；
 *  - 缓冲生命周期由本对象独占，几何体与管线只通过 RenderableGeometry 读取它。
 */
export class InstanceBuffer implements InstanceSource {

    public readonly name: string;
    /** 每实例颜色输入空间；默认 SRGB。 */
    public readonly colorSpace: COLOR_SPACE;

    private readonly _withColor: boolean;
    private readonly _strideFloats: number;
    private readonly _layout: GPUVertexBufferLayout;

    private _backing: Float32Array;
    private _bufferRes: GPUBufferResource;
    private _capacity: number;
    private _count = 0;

    /** 脏区间（float 下标，半开区间 [start, end)）；start === end 表示无脏数据 */
    private _dirtyStart = 0;
    private _dirtyEnd = 0;

    /** 实例矩阵/数量变更版本号（供组件侧缓存聚合包围体） */
    private _contentRevision = 0;

    constructor(config: Partial<InstanceBufferConfig> = {}) {
        this.name = config.name ?? 'InstanceBuffer';
        this.colorSpace = config.colorSpace ?? COLOR_SPACE.SRGB;
        this._withColor = config.withColor ?? false;
        this._strideFloats = INSTANCE_MATRIX_FLOATS + (this._withColor ? INSTANCE_COLOR_FLOATS : 0);
        this._capacity = Math.max(1, Math.floor(config.capacity ?? 64));
        this._backing = new Float32Array(this._capacity * this._strideFloats);
        this._layout = this._createLayout();
        this._bufferRes = this._createResource(this._backing);
    }

    private _createLayout(): GPUVertexBufferLayout {
        return createInstanceLayout(this._withColor);
    }

    private _createResource(backing: Float32Array): GPUBufferResource {
        return new GPUBufferResource({
            label: `${this.name}-instances`,
            size: backing.byteLength,
            usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
        }, backing);
    }

    /** 容量（最大实例数） */
    public get capacity(): number {
        return this._capacity;
    }

    /** 有效实例数（参与绘制的数量，可小于容量） */
    public get count(): number {
        return this._count;
    }

    /**
     * 实例矩阵/数量变更版本号。
     * 组件侧据此判断聚合包围体是否需要重算（颜色变更不计入）。
     */
    public get contentRevision(): number {
        return this._contentRevision;
    }

    /** 是否包含每实例颜色 */
    public get withColor(): boolean {
        return this._withColor;
    }

    /** 每实例占用的 float 数量 */
    public get strideFloats(): number {
        return this._strideFloats;
    }

    /** 每实例占用的字节数（64B / 80B） */
    public get strideBytes(): number {
        return this._strideFloats * 4;
    }

    /** GPU 缓冲的分配字节数（= capacity × strideBytes） */
    public get byteLength(): number {
        return this._bufferRes.size;
    }

    /** 当前 GPU 缓冲（设备恢复后自动指向新缓冲） */
    public get gpuBuffer(): GPUBuffer {
        return this._bufferRes.buffer;
    }

    /** 实例顶点布局（每次返回副本，供管线描述使用） */
    public getLayout(): GPUVertexBufferLayout {
        return {
            stepMode: this._layout.stepMode,
            arrayStride: this._layout.arrayStride,
            // @webgpu/types 将 attributes 声明为 Iterable，统一转数组后再复制
            attributes: Array.from(this._layout.attributes).map(attr => ({ ...attr }))
        };
    }

    /** 供 VertexInputBundle 等外部持有方读取的只读数据源 */
    public getSource(): DynamicVertexInputSource {
        return { gpuBuffer: this._bufferRes.buffer, byteLength: this._bufferRes.size };
    }

    /**
     * 设置有效实例数。
     * 超过容量时自动扩容（新纳入的实例矩阵为未定义内容，需调用方自行写入）。
     */
    public setCount(count: number): void {
        if (!Number.isFinite(count)) throw new TypeError(`${this.name}: 实例数必须是有限数值，收到 ${count}`);
        const next = Math.max(0, Math.floor(count));
        if (next > this._capacity) this.reserve(next);
        if (next !== this._count) {
            this._count = next;
            this._contentRevision++;
        }
    }

    /**
     * 确保容量不小于 minCapacity；不足时按 2 倍增长并重建 GPU 缓冲（保留已有数据）。
     * 布局（stride/attributes）不变，因此不会导致渲染管线重建。
     */
    public reserve(minCapacity: number): void {
        if (!Number.isFinite(minCapacity) || minCapacity <= this._capacity) return;

        let capacity = this._capacity;
        while (capacity < minCapacity) capacity *= 2;

        const previous = this._backing;
        const next = new Float32Array(capacity * this._strideFloats);
        next.set(previous.subarray(0, this._count * this._strideFloats));

        const previousRes = this._bufferRes;
        this._backing = next;
        this._capacity = capacity;
        // 构造时整缓冲上传，GPU 内容立即与新后备数组一致，因此脏区可以清空
        this._bufferRes = this._createResource(next);
        this._dirtyStart = 0;
        this._dirtyEnd = 0;

        ResourceManager.instance.release(previousRes);
    }

    private _assertInstanceIndex(index: number): void {
        if (!Number.isInteger(index) || index < 0 || index >= this._count) {
            throw new RangeError(`${this.name}: 实例索引 ${index} 超出有效范围 [0, ${this._count})`);
        }
    }

    private _markDirty(startFloat: number, endFloat: number): void {
        const max = this._capacity * this._strideFloats;
        const start = Math.max(0, Math.min(startFloat, max));
        const end = Math.max(0, Math.min(endFloat, max));
        if (start >= end) return;

        if (this._dirtyStart === this._dirtyEnd) {
            this._dirtyStart = start;
            this._dirtyEnd = end;
            return;
        }
        if (start < this._dirtyStart) this._dirtyStart = start;
        if (end > this._dirtyEnd) this._dirtyEnd = end;
    }

    /** 写入单个实例的世界矩阵 */
    public setMatrixAt(index: number, matrix: Matrix44): void {
        this.setMatrixElementsAt(index, matrix.elements);
    }

    /** 写入单个实例的世界矩阵（列主序 16 个元素） */
    public setMatrixElementsAt(index: number, elements: ArrayLike<number>): void {
        this._assertInstanceIndex(index);
        if (elements.length < INSTANCE_MATRIX_FLOATS) {
            throw new RangeError(`${this.name}: 实例矩阵需要 ${INSTANCE_MATRIX_FLOATS} 个元素，收到 ${elements.length}`);
        }
        const offset = index * this._strideFloats;
        for (let i = 0; i < INSTANCE_MATRIX_FLOATS; i++) {
            this._backing[offset + i] = elements[i];
        }
        this._markDirty(offset, offset + INSTANCE_MATRIX_FLOATS);
        this._contentRevision++;
    }

    /**
     * 批量写入实例矩阵（列主序平铺，长度必须是 16 的倍数）。
     * @param instanceOffset 起始实例下标
     */
    public updateMatrices(data: Float32Array, instanceOffset: number = 0): void {
        if (data.length % INSTANCE_MATRIX_FLOATS !== 0) {
            throw new RangeError(`${this.name}: 矩阵数据长度 ${data.length} 不是 ${INSTANCE_MATRIX_FLOATS} 的倍数`);
        }
        const incoming = data.length / INSTANCE_MATRIX_FLOATS;
        if (incoming === 0) return;

        const end = instanceOffset + incoming;
        this.reserve(end);

        const stride = this._strideFloats;
        if (stride === INSTANCE_MATRIX_FLOATS) {
            this._backing.set(data, instanceOffset * stride);
        } else {
            // 与颜色交错存储时逐实例搬运
            for (let i = 0; i < incoming; i++) {
                const src = i * INSTANCE_MATRIX_FLOATS;
                this._backing.set(data.subarray(src, src + INSTANCE_MATRIX_FLOATS), (instanceOffset + i) * stride);
            }
        }

        if (end > this._count) this._count = end;
        this._markDirty(instanceOffset * stride, end * stride);
        this._contentRevision++;
    }

    /** 追加一个实例矩阵，返回其下标 */
    public pushMatrix(matrix: Matrix44): number {
        const index = this._count;
        this.reserve(index + 1);
        this._count = index + 1;
        this.setMatrixAt(index, matrix);
        return index;
    }

    /** 读取单个实例矩阵到 out（用于聚合包围体、拾取等 CPU 侧计算） */
    public getMatrixAt(index: number, out: Matrix44): Matrix44 {
        this._assertInstanceIndex(index);
        const offset = index * this._strideFloats;
        out.elements.set(this._backing.subarray(offset, offset + INSTANCE_MATRIX_FLOATS));
        return out;
    }

    /** 写入单个实例颜色（需构造时 withColor = true） */
    public setColorAt(index: number, color: Color4): void {
        this.setColorRGBAAt(index, color.r, color.g, color.b, color.a);
    }

    /** 写入单个实例颜色分量（需构造时 withColor = true） */
    public setColorRGBAAt(index: number, r: number, g: number, b: number, a: number): void {
        if (!this._withColor) {
            throw new Error(`${this.name}: 未启用每实例颜色（构造时需 withColor = true）`);
        }
        this._assertInstanceIndex(index);
        const offset = index * this._strideFloats + INSTANCE_MATRIX_FLOATS;
        this._backing[offset] = r;
        this._backing[offset + 1] = g;
        this._backing[offset + 2] = b;
        this._backing[offset + 3] = a;
        this._markDirty(offset, offset + INSTANCE_COLOR_FLOATS);
    }

    /** 读取单个实例颜色（需构造时 withColor = true；用于调试/测试） */
    public getColorAt(index: number, out: Color4): Color4 {
        if (!this._withColor) {
            throw new Error(`${this.name}: 未启用每实例颜色（构造时需 withColor = true）`);
        }
        this._assertInstanceIndex(index);
        const offset = index * this._strideFloats + INSTANCE_MATRIX_FLOATS;
        out.elements[0] = this._backing[offset];
        out.elements[1] = this._backing[offset + 1];
        out.elements[2] = this._backing[offset + 2];
        out.elements[3] = this._backing[offset + 3];
        return out;
    }

    /**
     * 批量写入实例颜色（需构造时 withColor = true）。
     * 数据按实例顺序平铺，长度必须是 4 的倍数；超出容量时自动扩容。
     * @param instanceOffset 起始实例下标
     */
    public updateColors(data: Float32Array, instanceOffset: number = 0): void {
        if (!this._withColor) {
            throw new Error(`${this.name}: 未启用每实例颜色（构造时需 withColor = true）`);
        }
        if (data.length % INSTANCE_COLOR_FLOATS !== 0) {
            throw new RangeError(
                `${this.name}: 颜色数据长度 ${data.length} 不是 ${INSTANCE_COLOR_FLOATS} 的倍数`
            );
        }
        const incoming = data.length / INSTANCE_COLOR_FLOATS;
        if (incoming === 0) return;
        if (!Number.isInteger(instanceOffset) || instanceOffset < 0) {
            throw new RangeError(`${this.name}: 起始实例下标必须是非负整数，收到 ${instanceOffset}`);
        }

        const end = instanceOffset + incoming;
        this.reserve(end);

        const stride = this._strideFloats;
        const colorBase = INSTANCE_MATRIX_FLOATS;
        for (let i = 0; i < incoming; i++) {
            const dst = (instanceOffset + i) * stride + colorBase;
            const src = i * INSTANCE_COLOR_FLOATS;
            this._backing[dst] = data[src];
            this._backing[dst + 1] = data[src + 1];
            this._backing[dst + 2] = data[src + 2];
            this._backing[dst + 3] = data[src + 3];
        }

        if (end > this._count) this._count = end;
        // 颜色与矩阵交错存储，按整段标记脏区，确保与矩阵更新合并为一次上传
        this._markDirty(instanceOffset * stride, end * stride);
    }

    /**
     * 把累积的脏区间提交到 GPU。
     * @returns 本次上传的字节数（0 表示无脏数据）
     */
    public flush(): number {
        const start = this._dirtyStart;
        const end = this._dirtyEnd;
        if (start === end) return 0;

        this._dirtyStart = 0;
        this._dirtyEnd = 0;

        const elementCount = end - start;
        this._bufferRes.writeRange(this._backing, start * 4, start, elementCount);
        const bytes = elementCount * 4;
        Stats.frameAccumulate(INSTANCING_STATS_TYPE.INSTANCE_UPLOAD_BYTES, bytes);
        return bytes;
    }

    public destroy(): void {
        ResourceManager.instance.release(this._bufferRes);
    }

    /**
     * 手动重建 GPU 缓冲并整缓冲回放当前后备数据。
     *
     * 引擎的设备丢失恢复由 `ResourceManager.recreateAll()` 走同一条路径
     * （`GPUBufferResource.recreate()` → 用后备数组重新上传）；
     * 本方法提供给需要独立控制恢复时机的调用方与单测使用。
     */
    public recreate(): void {
        this._bufferRes.recreate();
        // 重建时已整缓冲回放，脏区可以丢弃
        this._dirtyStart = 0;
        this._dirtyEnd = 0;
    }
}
