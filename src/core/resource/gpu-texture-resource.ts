import { ResourceManager } from './resource-manager';
import { AbstractResource } from "./abstract-resource";
import { RESOURCE_TYPE } from '../../constant';
import { getGPUDevice } from '../gpu-device-provider';

/**
 * `GPUTexture` 资源封装（含纹理视图缓存）。
 * @group 资源
 */
export class GPUTextureResource extends AbstractResource {
  public readonly type = RESOURCE_TYPE.TEXTURE;
  public destroyed = false;

  private _texture: GPUTexture | null = null;
  private _desc: GPUTextureDescriptor;
  private _data?: ArrayBufferView;

  constructor(desc: GPUTextureDescriptor, data?: ArrayBufferView) {
    super();
    this._desc = JSON.parse(JSON.stringify(desc));
    this._data = data;
    this.create();
    ResourceManager.instance.register(this);
  }

  public get descriptor(): GPUTextureDescriptor {
    return this._desc;
  }

  public get texture(): GPUTexture {
    if (!this._texture) throw new Error('[GPUTexture] 纹理未创建');
    return this._texture;
  }

  private create() {
    this._texture = getGPUDevice().createTexture(this._desc);
    if (this._data && this._texture) {
      this.uploadTextureData(this._data as GPUAllowSharedBufferSource, this._desc.size);
    }
    this.destroyed = false;
  }

  private uploadTextureData(data: GPUAllowSharedBufferSource, size: GPUExtent3DStrict, mipLevel: number = 0) {
    if (!this._texture) throw new Error('[GPUTexture] 纹理未创建，无法上传数据');
    const bytesPerRow = this.getOptimalBytesPerRow();
    getGPUDevice().queue.writeTexture(
      { texture: this._texture, mipLevel },
      data,
      { bytesPerRow },
      size
    );
  }
  private getTextureWidth(): number {
    const size = this._desc.size;
    if (Array.isArray(size)) {
      return size[0] ?? 1;
    }
    return (size as GPUExtent3DDictStrict).width;
  }
  private getOptimalBytesPerRow(): number {
    const width = this.getTextureWidth();
    const format = this._desc.format;
    const bytesPerPixel = this.getBytesPerPixel(format);
    const bytesPerRow = Math.ceil((width * bytesPerPixel) / 256) * 256;

    return Math.max(256, bytesPerRow | 0);
  }
  private getBytesPerPixel(format: GPUTextureFormat): number {
    if (format.startsWith('rgba8unorm') || format.startsWith('rgb8unorm')) return 4;
    if (format.startsWith('r8unorm')) return 1;
    if (format.startsWith('rg8unorm')) return 2;

    throw new Error(`[GPUTexture] 不支持的纹理格式: ${format}，请补充 getBytesPerPixel 映射`);
  }

  public write(data: GPUAllowSharedBufferSource, layout: GPUTexelCopyBufferLayout, size: GPUExtent3DStrict, origin: GPUOrigin3D = [0, 0, 0], mipLevel: number = 0): void {
    if (!this._texture) throw new Error('texture 未创建');
    getGPUDevice().queue.writeTexture(
      {
        texture: this._texture!,
        mipLevel: mipLevel,
        origin: origin,
      },
      data, layout, size);
  }

  public destroy(): void {
    if (this.destroyed || !this._texture) return;
    this._texture.destroy();
    this._texture = null;
    this.destroyed = true;
  }

  public recreate(): void {
    this.destroy();
    this.create();
    this.markRecreated();
  }

  public getView(descriptor?: GPUTextureViewDescriptor): GPUTextureView {
    if (!this._texture) throw new Error('[GPUTexture] 纹理未创建，无法获取视图');
    return this._texture.createView(descriptor);
  }
}