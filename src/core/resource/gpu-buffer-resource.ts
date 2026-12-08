import { RESOURCE_TYPE } from "../../constant";
import { getGPUDevice } from '../gpu-device-provider';
import { AbstractResource } from "./abstract-resource";
import { ResourceManager } from "./resource-manager";

/**
 * `GPUBuffer` 资源封装（含尺寸与写入辅助）。
 * @group 资源
 */
export class GPUBufferResource extends AbstractResource {
    public readonly type = RESOURCE_TYPE.BUFFER;
    public destroyed = false;

    private _buffer: GPUBuffer | null = null;
    private _desc: GPUBufferDescriptor;
    private _data?: ArrayBufferView;

    constructor(desc: GPUBufferDescriptor, data?: ArrayBufferView) {
        super();
        this._desc = desc;
        this._data = data;
        this.create();

        ResourceManager.instance.register(this);
    }

    public get buffer(): GPUBuffer {
        if (!this._buffer) throw new Error('Buffer 未创建');
        return this._buffer;
    }

    /** 底层缓冲字节大小 */
    public get size(): number {
        return this._buffer?.size ?? this._desc.size;
    }

    /** 设备丢失恢复时用于重建的数据源 */
    public get sourceData(): ArrayBufferView | undefined {
        return this._data;
    }

    /**
     * 显式指定重建数据源。
     * 适用于"缓冲由外部按区间更新"的场景（如实例矩阵）：重建时必须回放完整数据，
     * 但不能让区间写入的数据视图覆盖它。
     */
    public setSourceData(data: ArrayBufferView): void {
        this._data = data;
    }

    private create(): void {
        this._buffer = getGPUDevice().createBuffer(this._desc);
        if (this._data) {
            getGPUDevice().queue.writeBuffer(this._buffer, 0, this._data as GPUAllowSharedBufferSource);
        }
        this.destroyed = false;
    }

    public write(data: ArrayBufferView, offset: number): void {
        if (!this._buffer) throw new Error('Buffer 未创建');
        getGPUDevice().queue.writeBuffer(this._buffer, offset, data as GPUAllowSharedBufferSource);
        // 整缓冲写入时同步重建数据源：设备丢失后 recreate() 才能回放"当前"内容。
        // 区间写入（offset > 0 或长度不足）不改变数据源，由持有者用 setSourceData 维护。
        if (offset === 0 && data.byteLength === this._buffer.size) {
            this._data = data;
        }
    }

    /**
     * 写入缓冲的一段区间（实例矩阵等增量更新使用）。
     * @param data 数据视图
     * @param bufferByteOffset 目标缓冲的字节偏移（WebGPU 要求 4 字节对齐）
     * @param dataElementOffset 数据视图内的元素偏移（非字节数）
     * @param elementCount 写入元素个数（非字节数）
     */
    public writeRange(data: ArrayBufferView, bufferByteOffset: number, dataElementOffset: number, elementCount: number): void {
        if (!this._buffer) throw new Error('Buffer 未创建');
        getGPUDevice().queue.writeBuffer(
            this._buffer,
            bufferByteOffset,
            data as GPUAllowSharedBufferSource,
            dataElementOffset,
            elementCount
        );
    }

    public destroy(): void {
        if (this.destroyed || !this._buffer) return;
        this._buffer.destroy();
        this._buffer = null;
        this.destroyed = true;
    }

    public recreate(): void {
        this.destroy();
        this.create();
        this.markRecreated();
    }
}