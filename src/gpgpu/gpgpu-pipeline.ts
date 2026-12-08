import { Nullable } from '../util/nullable';
import { getGPUDevice } from '../core/gpu-device-provider';
import { GPUComputePipelineResource } from '../core/resource/gpu-compute-pipeline-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import { ShaderManager } from '../shader/shader-manager';
import { GPGPU_DEFAULT_WORKGROUP_SIZE } from './gpgpu-config';
import { GpgpuBindingLayout, GpgpuBindGroupLayoutDescs, gpgpuBindGroupLayoutsKey } from './gpgpu-bindings';
import { GpgpuLimits } from './gpgpu-limits';

const ERROR_PREFIX = '[GpgpuPipelineCache]';

/** workgroup 三轴规模（必须与着色器 `@workgroup_size` 一致） */
export type GpgpuWorkgroupSize = readonly [number, number, number];

/** GPGPU 计算管线描述。 */
export interface GpgpuPipelineDesc {
    /** 调试标签 */
    name?: string;
    /** `ShaderLibrary` 键，按顺序拼接（支持 `#include`） */
    shaders: string[];
    /** 预处理宏（配合 `#ifdef`） */
    defines?: string[];
    /** 入口函数名，默认 `computeMain` */
    entryPoint?: string;
    /** 声明式绑定布局；省略时使用 `layout: 'auto'` */
    layout?: GpgpuBindGroupLayoutDescs;
    /** workgroup 规模，默认 `[64, 1, 1]`；创建前按设备限额校验 */
    workgroupSize?: GpgpuWorkgroupSize;
    /** pipeline-overridable constants */
    constants?: Record<string, number>;
}

/** GPGPU 计算管线缓存配置。 */
export interface GpgpuPipelineCacheConfig {
    name?: string;
    limits?: GpgpuLimits;
}

/**
 * 管线句柄：一次 `GpgpuPipelineCache.get()` 的结果。
 * 持有底层 `GPUComputePipelineResource`（设备恢复时自动重建）。
 */
export class GpgpuComputePipeline {
    public readonly key: string;
    public readonly name: string;
    public readonly code: string;
    public readonly entryPoint: string;
    public readonly workgroupSize: GpgpuWorkgroupSize;

    private readonly _resource: GPUComputePipelineResource;
    private readonly _layout: Nullable<GpgpuBindingLayout>;

    public constructor(
        key: string,
        name: string,
        code: string,
        entryPoint: string,
        workgroupSize: GpgpuWorkgroupSize,
        resource: GPUComputePipelineResource,
        layout: Nullable<GpgpuBindingLayout>
    ) {
        this.key = key;
        this.name = name;
        this.code = code;
        this.entryPoint = entryPoint;
        this.workgroupSize = workgroupSize;
        this._resource = resource;
        this._layout = layout;
    }

    public get pipeline(): GPUComputePipeline {
        return this._resource.pipeline;
    }

    /** 资源版本号（设备恢复后自增） */
    public get revision(): number {
        return this._resource.revision;
    }

    /** 是否使用显式布局（false 表示 `layout: 'auto'`） */
    public get hasExplicitLayout(): boolean {
        return this._layout !== null;
    }

    /** 布局组数：显式布局按描述；auto 布局至少 1 组 */
    public get bindGroupCount(): number {
        return this._layout ? this._layout.groupCount : 1;
    }

    /**
     * 取得 `@group` 布局。
     * 显式布局走 `GpgpuBindingLayout`；auto 布局向管线查询。
     */
    public bindGroupLayout(group: number = 0): GPUBindGroupLayout {
        return this._layout ? this._layout.getGroupLayout(group) : this.pipeline.getBindGroupLayout(group);
    }

    /** 手动重建底层管线（设备恢复演练 / 布局变化后） */
    public recreate(): void {
        this._resource.recreate();
    }

    /** 释放底层管线资源（布局由缓存统一持有并释放） */
    public destroy(): void {
        ResourceManager.instance.release(this._resource);
    }
}

function normalizeWorkgroup(size?: GpgpuWorkgroupSize): GpgpuWorkgroupSize {
    return size ?? [GPGPU_DEFAULT_WORKGROUP_SIZE, 1, 1];
}

function stableList(values?: string[]): string {
    return (values ?? []).slice().sort().join(',');
}

function stableConstants(constants?: Record<string, number>): string {
    if (!constants) return '';
    return Object.keys(constants).sort().map(key => `${key}=${constants[key]}`).join(',');
}

/**
 * 计算管线缓存。
 *
 * 职责：
 *  - 用 `ShaderManager` 组装 WGSL（`#include` / `#ifdef` / 占位符）；
 *  - 按 `shaders + defines + entryPoint + workgroup + layout + constants` 去重；
 *  - 显式布局按描述 key 去重（多个管线共享同一套布局资源）；
 *  - 创建时把**源码**传给 `GPUComputePipelineResource`，并传入布局提供器，
 *    保证设备丢失恢复时 ShaderModule 与显式布局都能重建。
 *
 * 注意：workgroup 规模无法从管线反查，必须与着色器声明保持一致（此处只做上限校验）。
 */
export class GpgpuPipelineCache {
    public readonly name: string;

    private readonly _limits: GpgpuLimits;
    private readonly _pipelines = new Map<string, GpgpuComputePipeline>();
    private readonly _layouts = new Map<string, GpgpuBindingLayout>();

    constructor(config: GpgpuPipelineCacheConfig = {}) {
        this.name = config.name ?? 'GpgpuPipelineCache';
        this._limits = config.limits ?? GpgpuLimits.resolve();
    }

    /** 已缓存的管线数量 */
    public get size(): number {
        return this._pipelines.size;
    }

    /** 已创建的布局数量（按描述去重后） */
    public get layoutCount(): number {
        return this._layouts.size;
    }

    /** 取得（或创建）管线 */
    public get(desc: GpgpuPipelineDesc): GpgpuComputePipeline {
        if (!desc.shaders || desc.shaders.length === 0) {
            throw new Error(`${ERROR_PREFIX} desc.shaders 不能为空`);
        }

        const entryPoint = desc.entryPoint ?? 'computeMain';
        const workgroup = normalizeWorkgroup(desc.workgroupSize);
        this._limits.validateWorkgroupSize(workgroup[0], workgroup[1], workgroup[2]);

        const layoutKey = desc.layout ? gpgpuBindGroupLayoutsKey(desc.layout) : 'auto';
        const key = [
            desc.shaders.join('+'),
            stableList(desc.defines),
            entryPoint,
            workgroup.join('x'),
            layoutKey,
            stableConstants(desc.constants),
        ].join('|');

        const cached = this._pipelines.get(key);
        if (cached) return cached;

        const label = desc.name ?? `${this.name}-pipeline`;
        ShaderManager.initialize();
        const code = ShaderManager.get(desc.shaders, desc.defines);
        const layout = this.resolveLayout(desc.layout, layoutKey);

        const module = getGPUDevice().createShaderModule({ code, label: `${label}-shader` });
        const resource = new GPUComputePipelineResource(
            {
                label,
                layout: layout ? layout.pipelineLayout : 'auto',
                compute: { module, entryPoint, constants: desc.constants },
            },
            { code, label: `${label}-shader` },
            layout ? () => layout.pipelineLayout : undefined
        );

        const handle = new GpgpuComputePipeline(key, label, code, entryPoint, workgroup, resource, layout);
        this._pipelines.set(key, handle);
        return handle;
    }

    /** 释放全部管线与布局资源 */
    public clear(): void {
        for (const pipeline of this._pipelines.values()) pipeline.destroy();
        this._pipelines.clear();
        for (const layout of this._layouts.values()) layout.destroy();
        this._layouts.clear();
    }

    /**
     * 手动重建全部布局与管线（设备恢复演练）。
     * 顺序：先布局（group → pipeline layout），再管线（提供器会读取新布局）。
     */
    public recreate(): void {
        for (const layout of this._layouts.values()) layout.recreate();
        for (const pipeline of this._pipelines.values()) pipeline.recreate();
    }

    public destroy(): void {
        this.clear();
    }

    private resolveLayout(
        descs: Nullable<GpgpuBindGroupLayoutDescs>,
        key: string
    ): Nullable<GpgpuBindingLayout> {
        if (!descs) return null;
        const existing = this._layouts.get(key);
        if (existing) return existing;

        const layout = new GpgpuBindingLayout(descs, this._limits);
        this._layouts.set(key, layout);
        return layout;
    }
}

