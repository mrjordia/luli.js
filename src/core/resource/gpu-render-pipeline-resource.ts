import { ResourceManager } from './resource-manager';
import { AbstractResource } from "./abstract-resource";
import { RESOURCE_TYPE } from '../../constant';
import { getGPUDevice } from '../gpu-device-provider';

/**
 * `GPURenderPipeline` 资源封装。
 * @group 资源
 */
export class GPURenderPipelineResource extends AbstractResource {
    public readonly type = RESOURCE_TYPE.RENDER_PIPELINE;
    public destroyed = false;

    private _renderPipeline: GPURenderPipeline | null = null;
    private _desc: GPURenderPipelineDescriptor;

    constructor(desc: GPURenderPipelineDescriptor) {
        super();
        this._desc = { ...desc };
        this.create();
        ResourceManager.instance.register(this);
    }

    public get pipeline(): GPURenderPipeline {
        if (!this._renderPipeline) throw new Error('Render pipeline is null');
        return this._renderPipeline;
    }

    private create(): void {
        this._renderPipeline = getGPUDevice().createRenderPipeline(this._desc);
        this.destroyed = false;
    }

    public destroy(): void {
        if (this.destroyed || !this._renderPipeline) return;
        this._renderPipeline = null;
        this.destroyed = true;
    }

    public recreate(): void {
        this.destroy();
        this.create();
        this.markRecreated();
    }
}