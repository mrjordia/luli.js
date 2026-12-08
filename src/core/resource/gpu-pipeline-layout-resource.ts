import { ResourceManager } from './resource-manager';
import { AbstractResource } from "./abstract-resource";
import { RESOURCE_TYPE } from '../../constant';
import { getGPUDevice } from '../gpu-device-provider';

/**
 * 管线布局描述提供器。
 *
 * 设备恢复时，若布局由其他资源构成（如 `GpgpuBindingLayout` 的 group 布局），
 * 直接保存描述对象会持有旧设备的布局；用提供器可在重建时读取当前布局。
 */
export type PipelineLayoutDescProvider = () => GPUPipelineLayoutDescriptor;

/**
 * `GPUPipelineLayout` 资源封装。
 * @group 资源
 */
export class GPUPipelineLayoutResource extends AbstractResource {
    public readonly type = RESOURCE_TYPE.PIPELINE_LAYOUT;
    public destroyed = false;

    private _pipelineLayout: GPUPipelineLayout | null = null;
    private readonly _desc?: GPUPipelineLayoutDescriptor;
    private readonly _descProvider?: PipelineLayoutDescProvider;

    /**
     * @param desc 静态描述，或返回描述的函数（设备恢复时重新求值）
     */
    constructor(desc: GPUPipelineLayoutDescriptor | PipelineLayoutDescProvider) {
        super();
        if (typeof desc === 'function') {
            this._descProvider = desc;
        } else {
            this._desc = { ...desc };
        }
        this.create();
        ResourceManager.instance.register(this);
    }

    public get layout(): GPUPipelineLayout {
        if (!this._pipelineLayout) throw new Error('GPUPipelineLayoutResource is null');
        return this._pipelineLayout!;
    }

    private create(): void {
        const desc = this._descProvider ? this._descProvider() : this._desc!;
        this._pipelineLayout = getGPUDevice().createPipelineLayout(desc);
        this.destroyed = false;
    }

    public destroy(): void {
        if (this.destroyed || !this._pipelineLayout) return;
        this._pipelineLayout = null;
        this.destroyed = true;
    }

    public recreate(): void {
        this.destroy();
        this.create();
        this.markRecreated();
    }
}