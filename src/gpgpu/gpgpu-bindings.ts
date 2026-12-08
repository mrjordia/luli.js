import { Nullable } from '../util/nullable';
import { GPUBindGroupLayoutResource } from '../core/resource/gpu-bind-group-layout-resource';
import { GPUPipelineLayoutResource } from '../core/resource/gpu-pipeline-layout-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import { GpgpuLimits } from './gpgpu-limits';

const ERROR_PREFIX = '[GpgpuBindingLayout]';

/** storage 缓冲在布局里的类型：`storage` = read_write，`read-only-storage` = read */
export interface GpgpuBufferBindingLayout {
    binding: number;
    kind: 'buffer';
    bufferType: GPUBufferBindingType;
    hasDynamicOffset?: boolean;
    /** 最小绑定字节数（提供时会做上限校验） */
    minBindingSize?: number;
}

/** GPGPU 纹理绑定布局。 */
export interface GpgpuTextureBindingLayout {
    binding: number;
    kind: 'texture';
    sampleType?: GPUTextureSampleType;
    viewDimension?: GPUTextureViewDimension;
    multisampled?: boolean;
}

/** GPGPU 存储纹理绑定布局。 */
export interface GpgpuStorageTextureBindingLayout {
    binding: number;
    kind: 'storage-texture';
    access?: GPUStorageTextureAccess;
    /** 必须是 storage 可用格式（构造时校验） */
    format: GPUTextureFormat;
    viewDimension?: GPUTextureViewDimension;
}

/** GPGPU 采样器绑定布局。 */
export interface GpgpuSamplerBindingLayout {
    binding: number;
    kind: 'sampler';
    type?: GPUSamplerBindingType;
}

/** GPGPU 绑定布局条目联合类型。 */
export type GpgpuBindingLayoutEntry =
    | GpgpuBufferBindingLayout
    | GpgpuTextureBindingLayout
    | GpgpuStorageTextureBindingLayout
    | GpgpuSamplerBindingLayout;

/**
 * 单个 `@group` 的布局描述。
 * `group` 必须从 0 开始连续（`GPUPipelineLayoutDescriptor.bindGroupLayouts` 的下标即 group 索引）。
 */
export interface GpgpuBindGroupLayoutDesc {
    group: number;
    label?: string;
    /** 默认 `GPUShaderStage.COMPUTE` */
    visibility?: GPUShaderStageFlags;
    entries: GpgpuBindingLayoutEntry[];
}

/** GPGPU 绑定组布局描述数组。 */
export type GpgpuBindGroupLayoutDescs = ReadonlyArray<GpgpuBindGroupLayoutDesc>;

/** 单条绑定的稳定键（与 entries 顺序无关） */
export function gpgpuBindingEntryKey(entry: GpgpuBindingLayoutEntry): string {
    switch (entry.kind) {
        case 'buffer':
            return `b${entry.binding}:${entry.bufferType}:${entry.hasDynamicOffset ? 1 : 0}:${entry.minBindingSize ?? 0}`;
        case 'texture':
            return `t${entry.binding}:${entry.sampleType ?? 'float'}:${entry.viewDimension ?? '2d'}:${entry.multisampled ? 1 : 0}`;
        case 'storage-texture':
            return `s${entry.binding}:${entry.access ?? 'write-only'}:${entry.format}:${entry.viewDimension ?? '2d'}`;
        case 'sampler':
            return `p${entry.binding}:${entry.type ?? 'filtering'}`;
    }
}

/**
 * 布局集合的稳定键：可用于管线缓存去重。
 * 只依赖描述内容（group / visibility / 各绑定参数），与对象实例无关。
 */
export function gpgpuBindGroupLayoutsKey(descs: GpgpuBindGroupLayoutDescs): string {
    return descs
        .map(desc => {
            const entries = desc.entries.map(gpgpuBindingEntryKey).sort().join(',');
            return `g${desc.group}:${desc.visibility ?? 0}[${entries}]`;
        })
        .sort()
        .join('|');
}

function normalizeDescs(descs: GpgpuBindGroupLayoutDescs, limits: GpgpuLimits): GpgpuBindGroupLayoutDesc[] {
    if (!descs || descs.length === 0) {
        throw new Error(`${ERROR_PREFIX} 至少需要一个 @group 描述`);
    }

    const sorted = descs
        .map(desc => ({ ...desc, entries: desc.entries.slice() }))
        .sort((a, b) => a.group - b.group);

    sorted.forEach((desc, index) => {
        if (!Number.isInteger(desc.group) || desc.group !== index) {
            throw new Error(`${ERROR_PREFIX} group 必须从 0 开始连续，期望 ${index}，收到 ${desc.group}`);
        }

        const used = new Set<number>();
        let storageBuffers = 0;
        let storageTextures = 0;

        for (const entry of desc.entries) {
            if (!Number.isInteger(entry.binding) || entry.binding < 0) {
                throw new Error(`${ERROR_PREFIX} binding 必须是 >= 0 的整数，收到 ${entry.binding}`);
            }
            if (used.has(entry.binding)) {
                throw new Error(`${ERROR_PREFIX} group ${desc.group} 中 binding ${entry.binding} 重复`);
            }
            used.add(entry.binding);

            if (entry.kind === 'buffer') {
                if (entry.bufferType === 'storage' || entry.bufferType === 'read-only-storage') {
                    storageBuffers++;
                    if (entry.minBindingSize !== undefined) limits.validateStorageBufferBinding(entry.minBindingSize);
                } else if (entry.minBindingSize !== undefined) {
                    limits.validateUniformBufferBinding(entry.minBindingSize);
                }
            } else if (entry.kind === 'storage-texture') {
                storageTextures++;
                limits.validateStorageTextureFormat(entry.format);
            }
        }

        limits.validateStorageBufferCount(storageBuffers);
        limits.validateStorageTextureCount(storageTextures);
    });

    return sorted;
}

function resolveVisibility(visibility?: GPUShaderStageFlags): GPUShaderStageFlags {
    if (visibility !== undefined) return visibility;
    return typeof GPUShaderStage === 'undefined' ? 0 : GPUShaderStage.COMPUTE;
}

function toLayoutEntry(entry: GpgpuBindingLayoutEntry, visibility: GPUShaderStageFlags): GPUBindGroupLayoutEntry {
    switch (entry.kind) {
        case 'buffer':
            return {
                binding: entry.binding,
                visibility,
                buffer: {
                    type: entry.bufferType,
                    hasDynamicOffset: entry.hasDynamicOffset ?? false,
                    minBindingSize: entry.minBindingSize,
                },
            };
        case 'texture':
            return {
                binding: entry.binding,
                visibility,
                texture: {
                    sampleType: entry.sampleType ?? 'float',
                    viewDimension: entry.viewDimension ?? '2d',
                    multisampled: entry.multisampled ?? false,
                },
            };
        case 'storage-texture':
            return {
                binding: entry.binding,
                visibility,
                storageTexture: {
                    access: entry.access ?? 'write-only',
                    format: entry.format,
                    viewDimension: entry.viewDimension ?? '2d',
                },
            };
        case 'sampler':
            return {
                binding: entry.binding,
                visibility,
                sampler: { type: entry.type ?? 'filtering' },
            };
    }
}

/**
 * 计算绑定布局集合。
 *
 * 职责：
 *  - 把声明式描述转成 `GPUBindGroupLayout` / `GPUPipelineLayout`（惰性创建）；
 *  - 构造期做能力校验（storage 数量、storage 纹理格式、uniform 大小等）；
 *  - 提供稳定 `key`（只依赖描述内容），供管线缓存去重。
 *
 * 设备恢复：底层包装成 `GPUBindGroupLayoutResource` / `GPUPipelineLayoutResource`，
 * 由 `ResourceManager.recreateAll()` 统一重建；`pipelineLayout` 使用**布局提供器**，
 * 重建时读取当前 group 布局，不会持有旧设备的布局对象。
 */
export class GpgpuBindingLayout {
    public readonly key: string;

    private readonly _descs: GpgpuBindGroupLayoutDesc[];
    private readonly _groupLayouts: Array<Nullable<GPUBindGroupLayoutResource>> = [];
    private _pipelineLayout: Nullable<GPUPipelineLayoutResource> = null;
    private _destroyed = false;

    constructor(descs: GpgpuBindGroupLayoutDescs, limits?: GpgpuLimits) {
        this._descs = normalizeDescs(descs, limits ?? GpgpuLimits.resolve());
        this.key = gpgpuBindGroupLayoutsKey(this._descs);
    }

    /** 布局描述（规范化后的副本，按 group 升序） */
    public get descs(): ReadonlyArray<GpgpuBindGroupLayoutDesc> {
        return this._descs;
    }

    public get groupCount(): number {
        return this._descs.length;
    }

    public get destroyed(): boolean {
        return this._destroyed;
    }

    /** 取得指定 `@group` 的布局（惰性创建；设备恢复后返回新对象） */
    public getGroupLayout(group: number = 0): GPUBindGroupLayout {
        this.assertAlive();
        const desc = this._descs[group];
        if (!desc) {
            throw new Error(`${ERROR_PREFIX} group ${group} 不存在（共 ${this._descs.length} 组）`);
        }

        let resource = this._groupLayouts[group];
        if (!resource) {
            resource = new GPUBindGroupLayoutResource({
                label: desc.label ?? `gpgpu-group-${group}`,
                entries: desc.entries.map(entry => toLayoutEntry(entry, resolveVisibility(desc.visibility))),
            });
            this._groupLayouts[group] = resource;
        }
        return resource.layout;
    }

    /** 管线布局（惰性创建；重建时通过提供器读取当前 group 布局） */
    public get pipelineLayout(): GPUPipelineLayout {
        this.assertAlive();
        if (!this._pipelineLayout) {
            this._pipelineLayout = new GPUPipelineLayoutResource(() => ({
                label: 'gpgpu-pipeline-layout',
                bindGroupLayouts: this._descs.map((_, index) => this.getGroupLayout(index)),
            }));
        }
        return this._pipelineLayout.layout;
    }

    /**
     * 手动重建布局资源（设备恢复演练 / 显式重建）。
     * 先重建 group 布局，再重建管线布局，保证提供器读到当前对象。
     */
    public recreate(): void {
        this.assertAlive();
        for (let i = 0; i < this._groupLayouts.length; i++) {
            this._groupLayouts[i]?.recreate();
        }
        this._pipelineLayout?.recreate();
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;

        const manager = ResourceManager.instance;
        if (this._pipelineLayout) {
            manager.release(this._pipelineLayout);
            this._pipelineLayout = null;
        }
        for (let i = 0; i < this._groupLayouts.length; i++) {
            const resource = this._groupLayouts[i];
            if (resource) {
                manager.release(resource);
                this._groupLayouts[i] = null;
            }
        }
    }

    private assertAlive(): void {
        if (this._destroyed) throw new Error(`${ERROR_PREFIX} 布局已销毁`);
    }
}

