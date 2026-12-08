import { Nullable } from '../util/nullable';
import { getGPUDevice } from '../core/gpu-device-provider';
import { GpgpuBuffer } from './gpgpu-buffer';
import { GpgpuTexture } from './gpgpu-texture';

const ERROR_PREFIX = '[GpgpuBindGroup]';

/** GPGPU 缓冲绑定值。 */
export interface GpgpuBufferBindingValue {
    kind: 'buffer';
    buffer: GpgpuBuffer;
    /** 字节偏移（必须是 4 的倍数） */
    offset?: number;
    /** 绑定字节数；省略时使用缓冲剩余长度 */
    size?: number;
}

/** GPGPU 纹理绑定值。 */
export interface GpgpuTextureBindingValue {
    kind: 'texture';
    texture: GpgpuTexture;
    /** 可选视图覆盖（省略时使用纹理的默认视图） */
    view?: GPUTextureViewDescriptor;
}

/** GPGPU 纹理视图绑定值。 */
export interface GpgpuViewBindingValue {
    kind: 'view';
    /** 外部持有的纹理视图（生命周期由调用方管理） */
    view: GPUTextureView;
}

/** GPGPU 采样器绑定值。 */
export interface GpgpuSamplerBindingValue {
    kind: 'sampler';
    sampler: GPUSampler;
}

/** GPGPU 绑定值联合类型（缓冲 / 纹理 / 视图 / 采样器）。 */
export type GpgpuBindingValue =
    | GpgpuBufferBindingValue
    | GpgpuTextureBindingValue
    | GpgpuViewBindingValue
    | GpgpuSamplerBindingValue;

/** GPGPU 绑定组条目（binding + 资源值）。 */
export interface GpgpuBindGroupEntry {
    binding: number;
    value: GpgpuBindingValue;
}

/** GPGPU 绑定组描述。 */
export interface GpgpuBindGroupDesc {
    /** 目标布局（取自 `GpgpuComputePipeline.bindGroupLayout()` 或 `GpgpuBindingLayout`） */
    layout: GPUBindGroupLayout;
    /** group 索引（仅参与缓存键与调试标签） */
    group?: number;
    label?: string;
    entries: GpgpuBindGroupEntry[];
}

const objectIds = new WeakMap<object, number>();
let nextObjectId = 1;

function objectId(value: object): number {
    let id = objectIds.get(value);
    if (id === undefined) {
        id = nextObjectId++;
        objectIds.set(value, id);
    }
    return id;
}

function viewKey(desc?: GPUTextureViewDescriptor): string {
    if (!desc) return 'default';
    return [
        desc.format ?? '',
        desc.dimension ?? '',
        desc.aspect ?? '',
        desc.baseMipLevel ?? 0,
        desc.mipLevelCount ?? 0,
        desc.baseArrayLayer ?? 0,
        desc.arrayLayerCount ?? 0,
    ].join(':');
}

function valueKey(value: GpgpuBindingValue): string {
    switch (value.kind) {
        case 'buffer':
            // 必须包含缓冲身份：Ping-Pong 的两个缓冲 revision 可能相同
            return `b:${value.buffer.id}:${value.buffer.revision}:${value.offset ?? 0}:${value.size ?? 0}`;
        case 'texture':
            return `t:${value.texture.id}:${value.texture.revision}:${viewKey(value.view)}`;
        case 'view':
            return `v:${objectId(value.view)}`;
        case 'sampler':
            return `s:${objectId(value.sampler)}`;
    }
}

function toEntry(entry: GpgpuBindGroupEntry): GPUBindGroupEntry {
    const value = entry.value;
    switch (value.kind) {
        case 'buffer': {
            const buffer = value.buffer.gpuBuffer;
            if (!buffer) {
                throw new Error(`${ERROR_PREFIX} 缓冲 ${value.buffer.name} 不可用（可能已销毁）`);
            }
            const resource: GPUBufferBinding = { buffer, offset: value.offset ?? 0 };
            if (value.size !== undefined) resource.size = value.size;
            return { binding: entry.binding, resource };
        }
        case 'texture':
            return { binding: entry.binding, resource: value.texture.getView(value.view) };
        case 'view':
            return { binding: entry.binding, resource: value.view };
        case 'sampler':
            return { binding: entry.binding, resource: value.sampler };
    }
}

/**
 * BindGroup 缓存。
 *
 * 缓存键 = 布局对象 + group + 每条绑定的资源版本：
 *  - `GpgpuBuffer.revision` / `GpgpuTexture.revision` 在扩容、设备恢复、手动 recreate 时自增；
 *  - 设备对象变化时整表清空（绑定对象无法跨设备复用）。
 *
 * 动态偏移（`hasDynamicOffset`）不进入缓存：BindGroup 只创建一次，
 * 提交时通过 `setBindGroup(index, bindGroup, offsets)` 传入。
 */
export class GpgpuBindGroupCache {
    public readonly name: string;

    private readonly _cache = new Map<string, GPUBindGroup>();
    private _device: Nullable<GPUDevice> = null;

    constructor(name: string = 'GpgpuBindGroupCache') {
        this.name = name;
    }

    public get size(): number {
        return this._cache.size;
    }

    /** 取得（或创建）BindGroup */
    public get(desc: GpgpuBindGroupDesc): GPUBindGroup {
        const device = this.syncDevice();
        const key = this.buildKey(desc);
        const cached = this._cache.get(key);
        if (cached) return cached;

        const bindGroup = device.createBindGroup({
            label: desc.label ?? `${this.name}-bg`,
            layout: desc.layout,
            entries: desc.entries.map(toEntry),
        });
        this._cache.set(key, bindGroup);
        return bindGroup;
    }

    public clear(): void {
        this._cache.clear();
    }

    private buildKey(desc: GpgpuBindGroupDesc): string {
        const entries = desc.entries
            .map(entry => `${entry.binding}=${valueKey(entry.value)}`)
            .sort()
            .join(',');
        return `l${objectId(desc.layout)}|g${desc.group ?? 0}|${entries}`;
    }

    /** 设备变化（含设备丢失恢复）时清空缓存，避免复用旧设备的 BindGroup */
    private syncDevice(): GPUDevice {
        const device = getGPUDevice();
        if (device !== this._device) {
            this._device = device;
            this._cache.clear();
        }
        return device;
    }
}
