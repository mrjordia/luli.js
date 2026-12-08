import { Matrix44 } from '../../math/matrix44';
import * as Algebra from '../../math/algebra';
import { ResourceManager } from '../resource/resource-manager';
import { GPUBufferResource } from '../resource/gpu-buffer-resource';
import { getGPUDevice } from '../gpu-device-provider';
import { Nullable } from '../../util/nullable';

/**
 * 对象数据：单个可渲染对象在渲染期中使用的绑定数据（变换 UBO / BindGroup / 骨骼等）。
 * @group 系统
 */
export class ObjectData {
  public worldMatrix = new Matrix44();
  public normalMatrix = new Matrix44();
  public receiveShadow: number = 0;

  public bindGroup: GPUBindGroup;

  private _uboResource: GPUBufferResource;
  private readonly _matrixData = new Float32Array(36);

  private readonly _bindGroupLayout: GPUBindGroupLayout;
  private readonly _defaultBoneBuffer: GPUBuffer;
  private _boneBuffer: GPUBuffer;

  constructor(objectBindGroupLayout: GPUBindGroupLayout, defaultBoneBuffer: GPUBuffer) {
    this._bindGroupLayout = objectBindGroupLayout;
    this._defaultBoneBuffer = defaultBoneBuffer;
    this._boneBuffer = defaultBoneBuffer;

    this._uboResource = new GPUBufferResource({
      size: this._matrixData.length * 4,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });

    this.bindGroup = this._createBindGroup();
  }

  public get boneBuffer(): GPUBuffer {
    return this._boneBuffer;
  }

  /**
   * 切换骨骼矩阵 Uniform 缓冲区。
   * 传入 null 时回退到默认恒等骨骼缓冲区（绑定姿态），用于非蒙皮对象或缺少 SkeletonComponent 的情况。
   */
  public setBoneBuffer(buffer: Nullable<GPUBuffer>): void {
    const target = buffer ?? this._defaultBoneBuffer;
    if (this._boneBuffer === target) return;
    this._boneBuffer = target;
    this.bindGroup = this._createBindGroup();
  }

  private _createBindGroup(): GPUBindGroup {
    return getGPUDevice().createBindGroup({
      layout: this._bindGroupLayout,
      entries: [
        { binding: 0, resource: { buffer: this._uboResource.buffer! } },
        { binding: 1, resource: { buffer: this._boneBuffer } }
      ]
    });
  }

  public update(worldMatrix: Matrix44) {
    Algebra.Copy(worldMatrix, this.worldMatrix);
    Algebra.InvertAffine(worldMatrix, this.normalMatrix);
    Algebra.TransposeMat44(this.normalMatrix, this.normalMatrix);

    // 0..32 在下面被完整覆盖；33..35 是 `TransformMatrix` 的对齐 pad（shader 不读），
    // 只清尾部即可。原先整块 36 float 清零 = 每对象每帧多 33 次写。
    const data = this._matrixData;
    data[33] = 0;
    data[34] = 0;
    data[35] = 0;
    data.set(this.worldMatrix.elements, 0);
    data.set(this.normalMatrix.elements, 16);
    data[32] = this.receiveShadow;

    this._uboResource.write(data, 0);
  }

  public destroy() {
    if (this._uboResource) {
      ResourceManager.instance.release(this._uboResource);
      (this._uboResource as any) = null;
    }
  }
}