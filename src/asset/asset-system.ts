import type {
    Asset,
    AssetBatchProgress,
    AssetDescriptor,
    AssetOptionsMap,
    AssetProgress,
    AssetSystemStats,
} from './asset-types';
import { ASSET_TYPE } from './asset-types';
import { ASSET_ERROR_PHASE, AssetLoadError } from './asset-error';
import type {
    AssetFetch,
    AssetLoader,
    AssetLoadOptions,
    RetryPolicy,
} from './asset-loader';
import type { AssetScope } from './asset-scope';
import type { AbstractAssetLoaderConfig } from './loaders/abstract-asset-loader';
import type { AssetValueMap } from './assets';
import { createAssetScope } from './core/asset-scope';
import { globalAssetScheduler } from './core/asset-scheduler';
import { AssetStore } from './core/asset-store';
import { Engine } from '../core/engine';
import { AudioLoader } from './loaders/audio-loader';
import { BinaryLoader } from './loaders/binary-loader';
import { GltfModelLoader } from './loaders/gltf-model-loader';
import { HdrImageLoader } from './loaders/hdr-image-loader';
import { ImageLoader } from './loaders/image-loader';
import { JsonLoader } from './loaders/json-loader';
import { TextLoader } from './loaders/text-loader';
import { VideoLoader } from './loaders/video-loader';

/**
 * 统一入口配置。
 *
 * 这些配置只影响“编排层”（批量、调度、重试、进度、作用域）；
 * 具体类型的解析参数仍由 AssetOptionsMap 决定。
 */
export interface AssetSystemConfig {
    /** 相对资源根目录；未提供时使用 document.baseURI */
    baseUrl?: string;
    /** 自定义 fetch，便于测试或接入统一网络层 */
    fetch?: AssetFetch;
    /** 全局并发上限，默认 6 */
    maxConcurrent?: number;
    /** 全局重试策略 */
    retry?: RetryPolicy;
    /** 单次请求超时，默认不超时 */
    timeoutMs?: number;
    /** 引用归零后延迟销毁；默认 0（立即释放） */
    idleReleaseMs?: number;
    /** 缓存条目上限；超过后优先淘汰空闲条目 */
    maxEntries?: number;
    /** 图片加载失败兜底，默认 'magenta' */
    imageFallback?: 'magenta' | 'reject';
    /** 全局进度回调；批次级回调见 AssetPreloadOptions */
    onProgress?: (progress: AssetProgress) => void;
    /** 全局错误回调；Loader 的兜底策略仍优先执行 */
    onError?: (error: AssetLoadError) => void;
}

/**
 * 单次加载的引用选项。
 *
 * 默认 retain = true：调用方获得 +1 引用，使用完毕后必须 release。
 * retain = false 时必须提供 scope：引用由 scope 持有，返回值在 scope 释放后失效。
 */
export interface AssetLoadRequestOptions {
    scope?: AssetScope;
    /** 覆盖全局 signal；多个 waiter 全部取消后才真正中断底层请求 */
    signal?: AbortSignal;
    /** 默认 true */
    retain?: boolean;
    /** 单次加载进度；与全局 onProgress 同时触发 */
    onProgress?: (progress: AssetProgress) => void;
}

export interface AssetPreloadOptions extends Omit<AssetLoadRequestOptions, 'onProgress'> {
    /** 批次进度；与全局 onProgress 可同时存在 */
    onProgress?: (progress: AssetBatchProgress) => void;
    /** 单条资产进度 */
    onAssetProgress?: (progress: AssetProgress) => void;
    /** 单条失败回调；failFast=false 时用于收集错误 */
    onError?: (error: AssetLoadError, descriptor: AssetDescriptor) => void;
    /** 遇到第一个失败是否立即结束；默认 false（继续加载其余条目） */
    failFast?: boolean;
}

/**
 * 统一入口契约（Phase 0 只定义接口，Phase 7 提供实现）。
 *
 * 实现原则：
 * - 不重复实现加载逻辑，全部委托给注册的 AssetLoader；
 * - 与分散入口共享同一个 AssetStore，保证同 key 同实例、引用计数一致；
 * - 只负责批量、进度、调度、作用域、策略覆盖与统计聚合。
 */
export interface IAssetSystem {
    configure(config: AssetSystemConfig): void;

    /**
     * 注册/覆盖某类型的 Loader。
     * 返回注销函数；注销不会销毁已加载资产，只影响后续 load 解析。
     */
    registerLoader<K extends ASSET_TYPE, V extends Asset>(
        loader: AssetLoader<K, V>
    ): () => void;

    /** 类型化通用加载 */
    load<K extends ASSET_TYPE>(
        descriptor: AssetDescriptor<K>,
        options?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[K]>;

    loadModel(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.MODEL],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.MODEL]>;

    loadImage(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.IMAGE],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.IMAGE]>;

    /** HDR 环境贴图（.hdr / RGBE，ADR-0003 Phase 1） */
    loadHdr(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.HDR],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.HDR]>;

    loadVideo(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.VIDEO],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.VIDEO]>;

    loadAudio(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.AUDIO],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.AUDIO]>;

    /**
     * 批量预载。
     * - 提供 scope：引用由 scope 持有，返回值为借用引用；
     * - 未提供 scope：返回资产由调用方持有 +1 引用，需要逐个 release。
     */
    preload(
        descriptors: readonly AssetDescriptor[],
        options?: AssetPreloadOptions
    ): Promise<readonly Asset[]>;

    /** 查看已缓存资产，不增加引用；不存在返回 null */
    get<K extends ASSET_TYPE>(key: string): AssetValueMap[K] | null;

    retain<T extends Asset>(asset: T): T;

    release(asset: Asset): void;

    /** 按缓存 key 释放；引用未归零时按 idle 策略处理 */
    releaseByKey(key: string): void;

    createScope(name: string): AssetScope;

    /** 支持按实例或名称释放 */
    releaseScope(scope: AssetScope | string): void;

    stats(): AssetSystemStats;

    /** 释放全部资产与作用域；不重置配置与已注册 Loader */
    destroy(): void;
}

/**
 * 统一入口默认实现。
 *
 * 缓存与引用计数由 AssetStore.global 提供；AssetSystem 只负责：
 * - Loader 注册与类型路由；
 * - 批量预载、进度、作用域；
 * - 错误归一化与统计聚合；
 * - 配置下发到各 Loader。
 */
export class AssetSystem implements IAssetSystem {
    private static _instance: AssetSystem | null = null;

    public static get instance(): AssetSystem {
        if (!AssetSystem._instance) {
            AssetSystem._instance = new AssetSystem();
        }
        return AssetSystem._instance;
    }

    private readonly _store = AssetStore.global;
    private readonly _loaders = new Map<ASSET_TYPE, AssetLoader<ASSET_TYPE, Asset>>();
    private readonly _scopes = new Map<string, AssetScope>();
    private _config: AssetSystemConfig = {};
    private _engineUnsubscribe: (() => void) | null = null;

    constructor(config: AssetSystemConfig = {}) {
        this.configure(config);
    }

    public configure(config: AssetSystemConfig): void {
        this._config = { ...this._config, ...config };

        this._store.configure({
            idleReleaseMs: this._config.idleReleaseMs,
            maxEntries: this._config.maxEntries,
        });

        if (this._config.maxConcurrent !== undefined) {
            globalAssetScheduler.setMaxConcurrent(this._config.maxConcurrent);
        }

        this._installBuiltInLoaders();

        if (!this._engineUnsubscribe) {
            this._engineUnsubscribe = Engine.addLifecycleListener({
                onDestroy: () => this.destroy(),
            });
        }
    }

    public registerLoader<K extends ASSET_TYPE, V extends Asset>(
        loader: AssetLoader<K, V>
    ): () => void {
        const type = loader.type;
        const previous = this._loaders.get(type);
        this._loaders.set(type, loader as unknown as AssetLoader<ASSET_TYPE, Asset>);

        return () => {
            if (previous) {
                this._loaders.set(type, previous);
            } else {
                this._loaders.delete(type);
            }
        };
    }

    public async load<K extends ASSET_TYPE>(
        descriptor: AssetDescriptor<K>,
        request: AssetLoadRequestOptions = {}
    ): Promise<AssetValueMap[K]> {
        const loader = this._loaders.get(descriptor.type);
        if (!loader) {
            const error = new AssetLoadError({
                key: descriptor.key ?? descriptor.url,
                assetType: descriptor.type,
                phase: ASSET_ERROR_PHASE.UNKNOWN,
                message: `[AssetSystem] 没有注册 ${descriptor.type} 类型的 Loader`,
            });
            this._config.onError?.(error);
            throw error;
        }

        const scope = request.scope;
        const retain = request.retain !== false;
        if (!retain && !scope) {
            throw new Error('[AssetSystem] retain=false 时必须提供 scope');
        }

        const loadOptions: AssetLoadOptions = {
            signal: request.signal,
            onProgress: progress => {
                request.onProgress?.(progress);
                this._config.onProgress?.(progress);
            },
        };

        let asset: Asset;
        try {
            asset = await loader.load(
                descriptor as AssetDescriptor<ASSET_TYPE>,
                loadOptions
            );

            if (scope) {
                try {
                    scope.add(asset);
                } catch (error) {
                    asset.release();
                    throw error;
                }
                if (!retain) {
                    asset.release();
                }
            }

            return asset as AssetValueMap[K];
        } catch (error) {
            const normalized = this._normalizeError(error, descriptor);
            this._config.onError?.(normalized);
            throw normalized;
        }
    }

    public loadModel(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.MODEL],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.MODEL]> {
        return this.load({ type: ASSET_TYPE.MODEL, url, options }, request);
    }

    public loadImage(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.IMAGE],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.IMAGE]> {
        return this.load({ type: ASSET_TYPE.IMAGE, url, options }, request);
    }

    public loadVideo(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.VIDEO],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.VIDEO]> {
        return this.load({ type: ASSET_TYPE.VIDEO, url, options }, request);
    }

    public loadHdr(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.HDR],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.HDR]> {
        return this.load({ type: ASSET_TYPE.HDR, url, options }, request);
    }

    public loadAudio(
        url: string,
        options?: AssetOptionsMap[ASSET_TYPE.AUDIO],
        request?: AssetLoadRequestOptions
    ): Promise<AssetValueMap[ASSET_TYPE.AUDIO]> {
        return this.load({ type: ASSET_TYPE.AUDIO, url, options }, request);
    }

    public async preload(
        descriptors: readonly AssetDescriptor[],
        options: AssetPreloadOptions = {}
    ): Promise<readonly Asset[]> {
        const total = descriptors.length;
        const scope = options.scope;
        const retain = !scope;
        const results: Array<Asset | undefined> = new Array(total);
        let completed = 0;
        let failed = 0;
        let lastProgress: AssetProgress | undefined;

        const run = async (descriptor: AssetDescriptor, index: number): Promise<void> => {
            try {
                const asset = await this.load(descriptor, {
                    scope,
                    retain,
                    signal: options.signal,
                    onProgress: progress => {
                        lastProgress = progress;
                        options.onAssetProgress?.(progress);
                    },
                });
                results[index] = asset as Asset;
            } catch (error) {
                failed++;
                const normalized = this._normalizeError(error, descriptor);
                if (options.onError) {
                    options.onError(normalized, descriptor);
                } else {
                    console.warn('[AssetSystem] preload 失败', normalized);
                }
                if (options.failFast) throw normalized;
            } finally {
                completed++;
                options.onProgress?.({
                    completed,
                    total,
                    failed,
                    ratio: total > 0 ? completed / total : 1,
                    current: lastProgress,
                });
            }
        };

        if (options.failFast) {
            await Promise.all(descriptors.map(run));
        } else {
            await Promise.allSettled(descriptors.map(run));
        }

        return results.filter((asset): asset is Asset => asset !== undefined);
    }

    public get<K extends ASSET_TYPE>(key: string): AssetValueMap[K] | null {
        return this._store.peek<Asset>(key) as unknown as AssetValueMap[K] | null;
    }

    public retain<T extends Asset>(asset: T): T {
        return this._store.retain(asset);
    }

    public release(asset: Asset): void {
        this._store.release(asset);
    }

    public releaseByKey(key: string): void {
        this._store.evict(key);
    }

    public createScope(name: string): AssetScope {
        if (this._scopes.has(name)) {
            console.warn(`[AssetSystem] scope "${name}" 已存在，将创建新实例`);
        }
        const scope = createAssetScope(name);
        this._scopes.set(name, scope);
        return scope;
    }

    public releaseScope(scope: AssetScope | string): void {
        const target = typeof scope === 'string'
            ? this._scopes.get(scope)
            : scope;
        if (!target) return;

        target.release();
        if (typeof scope === 'string') {
            this._scopes.delete(scope);
        } else if (this._scopes.get(target.name) === target) {
            this._scopes.delete(target.name);
        }
    }

    public stats(): AssetSystemStats {
        return this._store.stats();
    }

    public destroy(): void {
        if (this._engineUnsubscribe) {
            const unsubscribe = this._engineUnsubscribe;
            this._engineUnsubscribe = null;
            unsubscribe();
        }

        for (const scope of Array.from(this._scopes.values())) {
            try {
                scope.release();
            } catch (error) {
                console.warn('[AssetSystem] 释放 scope 失败', error);
            }
        }
        this._scopes.clear();
        this._loaders.clear();
        this._store.destroy();
    }

    private _installBuiltInLoaders(): void {
        const common: AbstractAssetLoaderConfig = {
            store: this._store,
            baseUrl: this._config.baseUrl,
            fetch: this._config.fetch,
            scheduler: globalAssetScheduler,
            retry: this._config.retry,
            timeoutMs: this._config.timeoutMs,
        };

        this._loaders.clear();
        this.registerLoader(new TextLoader(common));
        this.registerLoader(new JsonLoader(common));
        this.registerLoader(new BinaryLoader(common));
        this.registerLoader(new ImageLoader({
            ...common,
            fallback: this._config.imageFallback,
        }));
        this.registerLoader(new HdrImageLoader(common));
        this.registerLoader(new GltfModelLoader(common));
        this.registerLoader(new VideoLoader(common));
        this.registerLoader(new AudioLoader(common));
    }

    private _normalizeError(
        error: unknown,
        descriptor: AssetDescriptor
    ): AssetLoadError {
        if (error instanceof AssetLoadError) return error;
        const message = error instanceof Error ? error.message : String(error);
        return new AssetLoadError({
            key: descriptor.key ?? descriptor.url,
            assetType: descriptor.type,
            phase: ASSET_ERROR_PHASE.UNKNOWN,
            message: `加载 ${descriptor.url} 失败: ${message}`,
            originalError: error,
        });
    }
}
