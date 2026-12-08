import { Nullable } from '../util/nullable';
import { UUIDGenerator } from '../util/uuid';
import { GPUTextureResource } from '../core/resource/gpu-texture-resource';
import { ResourceManager } from '../core/resource/resource-manager';
import { GpgpuLimits } from './gpgpu-limits';

const ERROR_PREFIX = '[GpgpuTexture]';

/** GPGPU 纹理配置。 */
export interface GpgpuTextureConfig {
    /** 调试标签 */
    name?: string;
    width: number;
    height: number;
    /** 必须是 storage 可用格式（校验见 `GpgpuLimits.validateStorageTextureFormat`） */
    format: GPUTextureFormat;
    /** 层数 / 深度，默认 1 */
    depthOrArrayLayers?: number;
    /** mip 级数，默认 1 */
    mipLevelCount?: number;
    /** 完整用途覆盖；省略时默认包含 STORAGE_BINDING（计算输出）与 TEXTURE_BINDING（采样） */
    usage?: GPUTextureUsageFlags;
}

/**
 * 计算纹理（storage texture）。
 *
 * 适用场景：高度场 / 速度场 / 位移贴图等"计算写出、渲染采样"的数据。
 *
 * 设计要点：
 *  - **格式前置校验**：构造即校验 storage 格式白名单，避免运行期 WebGPU 延迟报错；
 *  - **惰性创建**：构造不动 GPU，首次访问 `texture` / `getView()` / `revision` 才创建；
 *  - **默认视图缓存**：同一 texture 实例复用默认视图；设备恢复（texture 对象变化）后自动刷新；
 *  - **设备恢复**：底层由 `GPUTextureResource` 托管并注册到 `ResourceManager`，`recreate()` 自动重建。
 *
 * 限制：不支持多采样（storage 纹理必须 sampleCount = 1）；CPU 初始化请通过
 * `GpgpuTexture` 暴露的资源或自行 `writeTexture`（首期由使用方负责）。
 */
export class GpgpuTexture {
    public readonly id = UUIDGenerator.generate();
    public readonly name: string;

    private readonly _width: number;
    private readonly _height: number;
    private readonly _depthOrArrayLayers: number;
    private readonly _format: GPUTextureFormat;
    private readonly _mipLevelCount: number;
    private readonly _usage?: GPUTextureUsageFlags;

    private _res: Nullable<GPUTextureResource> = null;
    private _view: Nullable<GPUTextureView> = null;
    private _viewTexture: Nullable<GPUTexture> = null;
    private _trackedTexture: Nullable<GPUTexture> = null;
    private _revision = 0;
    private _destroyed = false;

    constructor(config: GpgpuTextureConfig, limits?: GpgpuLimits) {
        (limits ?? GpgpuLimits.resolve()).validateStorageTextureFormat(config.format);
        this.name = config.name ?? 'GpgpuTexture';
        this._width = assertPositiveInteger(config.width, 'width');
        this._height = assertPositiveInteger(config.height, 'height');
        this._depthOrArrayLayers = assertPositiveInteger(config.depthOrArrayLayers ?? 1, 'depthOrArrayLayers');
        this._mipLevelCount = assertPositiveInteger(config.mipLevelCount ?? 1, 'mipLevelCount');
        this._format = config.format;
        this._usage = config.usage;
    }

    public get width(): number {
        return this._width;
    }

    public get height(): number {
        return this._height;
    }

    public get depthOrArrayLayers(): number {
        return this._depthOrArrayLayers;
    }

    public get format(): GPUTextureFormat {
        return this._format;
    }

    public get mipLevelCount(): number {
        return this._mipLevelCount;
    }

    public get destroyed(): boolean {
        return this._destroyed;
    }

    /** 底层纹理（惰性创建） */
    public get texture(): GPUTexture {
        this.assertAlive();
        if (!this._res) this._ensureResource();
        return this._res!.texture;
    }

    /** 资源版本号：底层纹理对象变化即自增（设备恢复 / recreate） */
    public get revision(): number {
        const texture = this.texture;
        if (texture !== this._trackedTexture) {
            this._trackedTexture = texture;
            this._revision++;
        }
        return this._revision;
    }

    /**
     * 获取纹理视图。
     * @param descriptor 传入时创建独立视图（不缓存）；省略时返回缓存的默认视图
     */
    public getView(descriptor?: GPUTextureViewDescriptor): GPUTextureView {
        const texture = this.texture;
        if (descriptor) return texture.createView(descriptor);

        if (!this._view || this._viewTexture !== texture) {
            this._viewTexture = texture;
            this._view = texture.createView();
        }
        return this._view;
    }

    /** 手动重建（设备丢失恢复由 ResourceManager 统一驱动） */
    public recreate(): void {
        this.assertAlive();
        if (!this._res) return;
        this._res.recreate();
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        if (this._res) {
            ResourceManager.instance.release(this._res);
            this._res = null;
        }
        this._view = null;
        this._viewTexture = null;
        this._trackedTexture = null;
    }

    private _ensureResource(): void {
        this.assertAlive();
        if (this._res) return;
        this._res = new GPUTextureResource({
            label: this.name,
            size: [this._width, this._height, this._depthOrArrayLayers],
            format: this._format,
            usage: this.resolveUsage(),
            mipLevelCount: this._mipLevelCount,
        });
    }

    /**
     * 解析创建用途。
     * 默认同时支持"计算写入"（STORAGE_BINDING）与"渲染采样"（TEXTURE_BINDING/Copy）。
     */
    private resolveUsage(): GPUTextureUsageFlags {
        if (this._usage !== undefined) return this._usage;
        if (typeof GPUTextureUsage === 'undefined') return 0;
        return GPUTextureUsage.STORAGE_BINDING |
            GPUTextureUsage.TEXTURE_BINDING |
            GPUTextureUsage.COPY_SRC |
            GPUTextureUsage.COPY_DST;
    }

    private assertAlive(): void {
        if (this._destroyed) throw new Error(`${ERROR_PREFIX} ${this.name} 已销毁`);
    }
}

function assertPositiveInteger(value: number, label: string): number {
    if (!Number.isInteger(value) || value <= 0) {
        throw new Error(`${ERROR_PREFIX} ${label} 必须是 > 0 的整数，收到 ${value}`);
    }
    return value;
}
