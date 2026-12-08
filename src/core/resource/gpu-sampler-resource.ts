import { ResourceManager } from './resource-manager';
import { AbstractResource } from "./abstract-resource";
import { RESOURCE_TYPE } from '../../constant';
import { getGPUDevice } from '../gpu-device-provider';

/**
 * `GPUSampler` 资源封装。
 * @group 资源
 */
export class GPUSamplerResource extends AbstractResource {
  public readonly type = RESOURCE_TYPE.SAMPLER;
  public destroyed = false;

  private _sampler: GPUSampler | null = null;
  private _desc: GPUSamplerDescriptor;

  constructor(desc: GPUSamplerDescriptor) {
    super();
    this._desc = { ...desc };
    this.create();
    ResourceManager.instance.register(this);
  }

  public get sampler(): GPUSampler {
    if (!this._sampler) throw new Error('Sampler 未创建');
    return this._sampler!;
  }

  private create() {
    this._sampler = getGPUDevice().createSampler(this._desc);
    this.destroyed = false;
  }

  public destroy(): void {
    if (this.destroyed || !this._sampler) return;
    this._sampler = null;
    this.destroyed = true;
  }

  public recreate(): void {
    this.destroy();
    this.create();
    this.markRecreated();
  }
}