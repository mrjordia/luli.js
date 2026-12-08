import { GPUTextureResource } from '../resource/gpu-texture-resource';
import { ResourceManager } from '../resource/resource-manager';

/**
 * GPU 纹理池：按描述符（尺寸/格式/采样数/usage）复用并回收 GPUTexture，降低频繁创建 / 销毁开销。
 * @group 渲染管
 */
export class GPUTexturePool {
  private static _instance: GPUTexturePool;

  private readonly _pool = new Map<string, Array<{
    tex: GPUTextureResource;
    sizeBytes: number;
    lastUsed: number;
  }>>();

  private readonly _destroyQueue: GPUTextureResource[] = [];

  private _byteSize = 128 * 1024 * 1024;
  private _currentTotalBytes = 0;

  static get instance(): GPUTexturePool {
    if (!this._instance) this._instance = new GPUTexturePool();
    return this._instance;
  }

  public initialize(sizeInMB?: number): void {
    if (sizeInMB !== undefined) {
      this._byteSize = sizeInMB * 1024 * 1024;
    }
  }

  public get(desc: GPUTextureDescriptor): GPUTextureResource {
    const key = this._getKey(desc);

    const list = this._pool.get(key);
    if (list && list.length > 0) {
      const entry = list.pop()!;
      this._currentTotalBytes -= entry.sizeBytes;
      // console.log('[纹理池] 复用:', key);
      return entry.tex;
    }

    // console.log('[纹理池] 创建:', key);
    return new GPUTextureResource(desc);
  }

  public release(tex: GPUTextureResource): void {
    if (!tex || tex.destroyed) return;

    const key = this._getKey(tex.descriptor);
    const sizeBytes = this.estimateTextureBytes(tex.descriptor);

    if (!this._pool.has(key)) {
      this._pool.set(key, []);
    }

    const list = this._pool.get(key)!;
    list.push({
      tex,
      sizeBytes,
      lastUsed: performance.now(),
    });
    this._currentTotalBytes += sizeBytes;

    this.evictLRU();
  }

  public flush(): void {
    for (const tex of this._destroyQueue) {
      if (!tex.destroyed) {
        ResourceManager.instance.release(tex);
      }
    }
    this._destroyQueue.length = 0;
  }

  public clearAll(): void {
    this._pool.forEach(list => {
      list.forEach(e => ResourceManager.instance.release(e.tex));
    });
    this._pool.clear();
    this._currentTotalBytes = 0;
    this.flush();
  }

  private evictLRU(): void {
    while (this._currentTotalBytes > this._byteSize) {
      let oldestKey: string | null = null;
      let oldestTime = Infinity;

      for (const [key, list] of this._pool) {
        if (list.length === 0) continue;
        const lastUsed = list[list.length - 1].lastUsed;
        if (lastUsed < oldestTime) {
          oldestTime = lastUsed;
          oldestKey = key;
        }
      }

      if (!oldestKey) break;

      const list = this._pool.get(oldestKey)!;
      for (const entry of list) {
        this._destroyQueue.push(entry.tex);
        this._currentTotalBytes -= entry.sizeBytes;
      }
      this._pool.delete(oldestKey);
      // console.log('[纹理池] LRU 淘汰尺寸:', oldestKey);
    }
  }

  /**
   * 归一化 GPUExtent3D：兼容 number / number[] / {width,height,depthOrArrayLayers} 三种写法。
   * 池 key 必须覆盖所有影响内存布局的维度，否则会误复用（例如 2D 与 2DArray 同尺寸同格式）。
   */
  private _extent(desc: GPUTextureDescriptor): { w: number; h: number; d: number } {
    const s = desc.size as any;
    if (typeof s === 'number') return { w: s, h: s, d: 1 };
    if (Array.isArray(s)) return { w: s[0] ?? 1, h: s[1] ?? 1, d: s[2] ?? 1 };
    return { w: s?.width ?? 1, h: s?.height ?? 1, d: s?.depthOrArrayLayers ?? 1 };
  }

  private estimateTextureBytes(desc: GPUTextureDescriptor): number {
    const { w, h, d } = this._extent(desc);
    const mipFactor = (desc.mipLevelCount ?? 1) > 1 ? 1.34 : 1;
    return w * h * d * this.getBytesPerPixel(desc.format) * mipFactor;
  }

  private getBytesPerPixel(format: GPUTextureFormat): number {
    switch (format) {
      case 'r8unorm': return 1;
      case 'rgba8unorm':
      case 'bgra8unorm':
      case 'depth32float':
      case 'depth24plus-stencil8': return 4;
      case 'rg16float': return 4;
      case 'rgba16float': return 8;
      default: return 4;
    }
  }

  private _getKey(desc: GPUTextureDescriptor): string {
    const { w, h, d } = this._extent(desc);
    const viewFormats = Array.from(desc.viewFormats ?? []).join(',');
    return `${w}:${h}:${d}:${desc.format}:${desc.mipLevelCount ?? 1}:${desc.dimension ?? '2d'}:${desc.usage}:${desc.sampleCount || 1}:${viewFormats}`;
  }
}