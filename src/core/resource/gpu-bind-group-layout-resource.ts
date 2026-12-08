import { ResourceManager } from './resource-manager';
import { AbstractResource } from "./abstract-resource";
import { RESOURCE_TYPE } from '../../constant';
import { getGPUDevice } from '../gpu-device-provider';

/**
 * `GPUBindGroupLayout` 资源封装。
 * @group 资源
 */
export class GPUBindGroupLayoutResource extends AbstractResource {
    public readonly type = RESOURCE_TYPE.BIND_GROUP_LAYOUT;
    public destroyed = false;

    private _bindGroupLayout: GPUBindGroupLayout | null = null;
    private _desc: GPUBindGroupLayoutDescriptor;

    constructor(desc: GPUBindGroupLayoutDescriptor) {
        super();
        this._desc = { ...desc };
        this.create();
        ResourceManager.instance.register(this);
    }

    public get layout(): GPUBindGroupLayout {
        if (!this._bindGroupLayout) throw new Error('bind group layout is null');
        return this._bindGroupLayout;
    }

    private create(): void {
        this._bindGroupLayout = getGPUDevice().createBindGroupLayout(this._desc);
        this.destroyed = false;
    }

    public destroy(): void {
        if (this.destroyed || !this._bindGroupLayout) return;
        this._bindGroupLayout = null;
        this.destroyed = true;
    }

    public recreate(): void {
        this.destroy();
        this.create();
        this.markRecreated();
    }
}