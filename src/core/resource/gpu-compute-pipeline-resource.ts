import { ResourceManager } from './resource-manager';
import { AbstractResource } from "./abstract-resource";
import { RESOURCE_TYPE } from '../../constant';
import { getGPUDevice } from '../gpu-device-provider';

/**
 * 计算管线的着色器来源。
 *
 * 设备丢失恢复时必须**重新创建** `GPUShaderModule`：模块与创建设备绑定，
 * 旧设备的模块不能用于新设备。提供 `code` 时 `recreate()` 会重建模块；
 * 未提供时沿用描述符里传入的 module（仅适用于不跨设备重建的场景）。
 */
export interface ComputePipelineShaderSource {
    /** WGSL 源码 */
    code: string;
    /** 调试标签 */
    label?: string;
}

/**
 * `GPUComputePipeline` 资源封装。
 * @group 资源
 */
export class GPUComputePipelineResource extends AbstractResource {
    public readonly type = RESOURCE_TYPE.COMPUTE_PIPELINE;
    public destroyed = false;

    private _computePipeline: GPUComputePipeline | null = null;
    private readonly _desc: GPUComputePipelineDescriptor;
    private readonly _shader?: ComputePipelineShaderSource;
    private readonly _layoutProvider?: () => GPUPipelineLayout | GPUAutoLayoutMode;
    /** 仅在 recreate() 时置位：首次创建沿用调用方传入的 module，避免重复编译 */
    private _rebuildModule = false;

    /**
     * @param desc 管线描述符；首次创建直接使用其中的 module
     * @param shader 可选着色器源码：提供后，设备恢复重建时用源码重建 module
     * @param layoutProvider 可选布局提供器：提供时优先于 `desc.layout`（首次创建与设备恢复重建都会求值）
     */
    constructor(
        desc: GPUComputePipelineDescriptor,
        shader?: ComputePipelineShaderSource,
        layoutProvider?: () => GPUPipelineLayout | GPUAutoLayoutMode
    ) {
        super();
        this._desc = { ...desc };
        this._shader = shader;
        this._layoutProvider = layoutProvider;
        this.create();
        ResourceManager.instance.register(this);
    }

    /** 设备恢复用的着色器源码（未提供时为 undefined） */
    public get shaderSource(): ComputePipelineShaderSource | undefined {
        return this._shader;
    }

    public get pipeline(): GPUComputePipeline {
        if (!this._computePipeline) throw new Error('Compute pipeline is null');
        return this._computePipeline;
    }

    private create(): void {
        const device = getGPUDevice();
        const desc: GPUComputePipelineDescriptor = { ...this._desc };
        if (this._layoutProvider) {
            // 设备恢复：显式布局可能已被重建，重新求值
            desc.layout = this._layoutProvider();
        }
        if (this._rebuildModule && this._shader) {
            // 设备恢复：描述符里的 module 属于旧设备，必须用源码重建
            desc.compute = {
                ...desc.compute,
                module: device.createShaderModule({ code: this._shader.code, label: this._shader.label }),
            };
        }
        this._computePipeline = device.createComputePipeline(desc);
        this._rebuildModule = false;
        this.destroyed = false;
    }

    public destroy(): void {
        if (this.destroyed || !this._computePipeline) return;
        this._computePipeline = null;
        this.destroyed = true;
    }

    public recreate(): void {
        this.destroy();
        this._rebuildModule = this._shader !== undefined;
        this.create();
        this.markRecreated();
    }
}