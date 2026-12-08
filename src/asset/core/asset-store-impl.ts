import {
    ASSET_CACHE_MODE,
    ASSET_STATE,
    ASSET_TYPE,
} from '../asset-types';
import type {
    Asset,
    AssetDescriptor,
    AssetFetch,
    AssetProgress,
    AssetSystemStats,
} from '../asset-types';
import type {
    AssetCreateContext,
    AssetLoadOptions,
    AssetResolver,
    AssetScheduler,
} from '../asset-loader';
import type { AssetValueMap } from '../assets';
import type {
    AssetStoreConfig,
    AssetStoreEntrySnapshot,
    AssetStoreOptions,
    IAssetStore,
} from './asset-store';
import { createAbortError } from './abort';
import { globalAssetScheduler } from './asset-scheduler';

/** Store 内部条目：缓存键 / 加载 Promise / 引用计数 / 生命周期状态。 */
interface StoreEntry {
    readonly key: string;
    readonly controller: AbortController;
    readonly destroy: (asset: Asset) => void;
    readonly recreate?: (asset: Asset) => void | Promise<void>;
    readonly cacheMode: ASSET_CACHE_MODE;
    readonly cached: boolean;
    readonly assetType: ASSET_TYPE;
    readonly onProgress?: (progress: AssetProgress) => void;
    readonly fetch: AssetFetch;
    readonly scheduler: AssetScheduler;
    readonly resolver: AssetResolver;
    readonly bytes: number;
    promise: Promise<Asset>;
    asset: Asset | null;
    state: ASSET_STATE;
    refCount: number;
    waiters: number;
    idleTimer: ReturnType<typeof setTimeout> | null;
    evictOnZero: boolean;
    released: boolean;
    error: unknown;
}

const defaultFetch: AssetFetch = (url, init) => {
    if (typeof fetch !== 'function') {
        return Promise.reject(new Error('[AssetStore] 当前环境不支持 fetch'));
    }
    return fetch(url, init);
};

function defaultAssetDestroy(asset: Asset): void {
    const candidate = asset as Asset & { destroy?: () => void };
    if (typeof candidate.destroy === 'function') {
        candidate.destroy();
    }
}

function clamp01(value: number): number {
    return Math.max(0, Math.min(1, value));
}

/** 未配置 resolver 时的兜底实现：加载依赖资产会直接报错。 */
class FallbackResolver implements AssetResolver {
    constructor(private readonly _store: AssetStore) { }

    public load<K extends ASSET_TYPE>(
        _descriptor: AssetDescriptor<K>,
        _options?: AssetLoadOptions
    ): Promise<AssetValueMap[K]> {
        return Promise.reject(
            new Error('[AssetStore] 未配置 AssetResolver，无法加载依赖资产')
        );
    }

    public retain<T extends Asset>(asset: T): T {
        return this._store.retain(asset);
    }

    public release(asset: Asset): void {
        this._store.release(asset);
    }
}

/**
 * AssetStore 默认实现（`IAssetStore` 的默认实现；全局单例见 `AssetStore.global`）。
 *
 * @remarks
 * 缓存 key 由调用方（Loader / AssetSystem）通过 `buildAssetKey` 生成；
 * Store 本身不负责解析 URL 或加载资源，只负责：
 * - in-flight Promise 去重；
 * - 引用计数；
 * - idle / evict / destroy 生命周期；
 * - 统计与 entry 快照。
 * @group 资产
 */
export class AssetStore implements IAssetStore {
    private static _global: AssetStore | null = null;

    /** 全局单例（懒创建）。 */
    public static get global(): AssetStore {
        if (!AssetStore._global) {
            AssetStore._global = new AssetStore();
        }
        return AssetStore._global;
    }

    private readonly _entries = new Map<string, StoreEntry>();
    private readonly _allEntries = new Set<StoreEntry>();
    private readonly _assetEntries = new WeakMap<Asset, StoreEntry>();
    private _idleReleaseMs: number;
    private _maxEntries: number;
    private readonly _fetch: AssetFetch;
    private readonly _scheduler: AssetScheduler;
    private readonly _resolver: AssetResolver;
    private readonly _onProgress?: (progress: AssetProgress) => void;

    constructor(config: AssetStoreConfig = {}) {
        this._idleReleaseMs = Math.max(0, config.idleReleaseMs ?? 0);
        this._maxEntries = Math.max(0, Math.floor(config.maxEntries ?? 0));
        this._fetch = config.fetch ?? defaultFetch;
        this._scheduler = config.scheduler ?? globalAssetScheduler;
        this._resolver = config.resolver ?? new FallbackResolver(this);
        this._onProgress = config.onProgress;
    }

    /**
     * 运行时更新空闲释放 / 条目上限配置（不影响已加载资产）。
     * @param config 新的配置项（仅更新提供的字段）
     */
    public configure(config: AssetStoreConfig): void {
        if (config.idleReleaseMs !== undefined) {
            this._idleReleaseMs = Math.max(0, config.idleReleaseMs);
        }
        if (config.maxEntries !== undefined) {
            this._maxEntries = Math.max(0, Math.floor(config.maxEntries));
            this._enforceMaxEntries();
        }
    }

    /**
     * 获取资产：命中缓存则复用并增加引用；否则通过 `factory` 创建（in-flight 去重）。
     *
     * @remarks
     * `cache = NONE` 时不进入缓存、每次新建；`AUTO` / `KEEP_ALIVE` 命中缓存时复用。
     * 传入已中止的 `signal` 会立即 reject。
     * @param key 缓存键（通常由 `buildAssetKey` 生成）
     * @param factory 创建资产的工厂（接收加载上下文）
     * @param options 缓存模式 / 取消信号 / 自定义 fetch / 销毁回调等
     * @returns 解析为资产实例的 Promise
     */
    public acquire<T extends Asset>(
        key: string,
        factory: (context: AssetCreateContext) => Promise<T>,
        options: AssetStoreOptions<T> = {}
    ): Promise<T> {
        if (options.signal?.aborted) {
            return Promise.reject(createAbortError());
        }

        const cacheMode = options.cache ?? ASSET_CACHE_MODE.AUTO;
        if (cacheMode === ASSET_CACHE_MODE.NONE) {
            const detached = this._createEntry(key, factory, options, false);
            return this._trackWaiter<T>(detached, options.signal);
        }

        const existing = this._entries.get(key);
        if (existing) {
            if ((existing.state === ASSET_STATE.READY
                || existing.state === ASSET_STATE.IDLE)
                && existing.asset) {
                try {
                    this.retain(existing.asset);
                    return Promise.resolve(existing.asset as T);
                } catch (error) {
                    return Promise.reject(error);
                }
            }
            if (existing.state === ASSET_STATE.LOADING) {
                return this._trackWaiter<T>(existing, options.signal);
            }
            this._destroyEntry(existing);
        }

        const entry = this._createEntry(key, factory, options, true);
        return this._trackWaiter<T>(entry, options.signal);
    }

    /**
     * 只读查看已就绪的缓存资产（不增加引用，不触发加载）。
     * @param key 缓存键
     * @returns 已就绪 / 空闲状态的资产；不存在或未就绪返回 null
     */
    public peek<T extends Asset>(key: string): T | null {
        const entry = this._entries.get(key);
        if (!entry || !entry.asset) return null;
        if (entry.state !== ASSET_STATE.READY && entry.state !== ASSET_STATE.IDLE) {
            return null;
        }
        return entry.asset as T;
    }

    /**
     * 增加资产引用计数，并取消其空闲释放计时。
     * @param asset 已由本 Store 登记的资产
     * @returns 传入的资产本身
     * @throws 资产已被释放时抛出
     */
    public retain<T extends Asset>(asset: T): T {
        const entry = this._assetEntries.get(asset);
        if (!entry) {
            console.warn('[AssetStore] retain 未登记的资产', asset);
            return asset;
        }
        if (entry.state === ASSET_STATE.RELEASED) {
            throw new Error(`[AssetStore] 资产已释放: ${entry.key}`);
        }
        if (entry.idleTimer) {
            clearTimeout(entry.idleTimer);
            entry.idleTimer = null;
        }
        entry.refCount++;
        entry.state = ASSET_STATE.READY;
        return asset;
    }

    /**
     * 释放一次引用；计数归零后按缓存策略销毁 / 进入空闲计时。
     * @param asset 已由本 Store 登记的资产
     */
    public release(asset: Asset): void {
        const entry = this._assetEntries.get(asset);
        if (!entry || entry.state === ASSET_STATE.RELEASED) return;
        if (entry.refCount <= 0) return;

        entry.refCount--;
        if (entry.refCount > 0) return;

        if (entry.evictOnZero) {
            this._destroyEntry(entry);
            return;
        }
        if (!entry.cached) {
            this._destroyEntry(entry);
            return;
        }
        if (entry.cacheMode === ASSET_CACHE_MODE.KEEP_ALIVE) {
            entry.state = ASSET_STATE.IDLE;
            return;
        }
        if (this._idleReleaseMs > 0) {
            entry.state = ASSET_STATE.IDLE;
            entry.idleTimer = setTimeout(() => {
                entry.idleTimer = null;
                if (entry.refCount === 0 && entry.state !== ASSET_STATE.RELEASED) {
                    this._destroyEntry(entry);
                }
            }, this._idleReleaseMs);
            return;
        }
        this._destroyEntry(entry);
    }

    /**
     * 主动移除缓存条目；若仍有引用则推迟到引用归零时销毁。
     * @param key 缓存键
     */
    public evict(key: string): void {
        const entry = this._entries.get(key);
        if (!entry) return;
        if (entry.refCount > 0) {
            entry.evictOnZero = true;
            return;
        }
        this._destroyEntry(entry);
    }

    /**
     * 统计快照（总数 / 加载中 / 就绪 / 失败 / 空闲 / 总字节数）。
     * @returns 当前 Store 的统计信息
     */
    public stats(): AssetSystemStats {
        let loading = 0;
        let ready = 0;
        let failed = 0;
        let idle = 0;
        let totalBytes = 0;

        for (const entry of this._entries.values()) {
            switch (entry.state) {
                case ASSET_STATE.LOADING:
                    loading++;
                    break;
                case ASSET_STATE.READY:
                    ready++;
                    break;
                case ASSET_STATE.FAILED:
                    failed++;
                    break;
                default:
                    break;
            }
            if (entry.refCount === 0) idle++;
            totalBytes += entry.bytes;
        }

        return {
            total: this._entries.size,
            loading,
            ready,
            failed,
            idle,
            totalBytes,
        };
    }

    /**
     * 所有缓存条目的快照（用于调试 / 监控面板）。
     * @returns 条目快照数组
     */
    public entries(): readonly AssetStoreEntrySnapshot[] {
        const snapshots: AssetStoreEntrySnapshot[] = [];
        for (const entry of this._entries.values()) {
            snapshots.push({
                key: entry.key,
                assetKey: entry.asset?.assetKey ?? entry.key,
                assetType: entry.assetType,
                state: entry.state,
                refCount: entry.refCount,
                bytes: entry.bytes,
            });
        }
        return snapshots;
    }

    /**
     * 对指定条目执行设备恢复重建（仅当条目配置了 `recreate` 时生效）。
     * @param key 缓存键
     */
    public async recreate(key: string): Promise<void> {
        const entry = this._entries.get(key);
        if (!entry?.asset || !entry.recreate) return;
        await entry.recreate(entry.asset);
    }

    /** 销毁所有条目：中止在途加载并释放全部资产。 */
    public destroy(): void {
        const entries = Array.from(this._allEntries);
        for (const entry of entries) {
            if (entry.state === ASSET_STATE.LOADING) {
                entry.controller.abort();
            }
            this._destroyEntry(entry);
        }
        this._entries.clear();
        this._allEntries.clear();
    }

    /** 在控制台打印统计与条目表格（调试用）。 */
    public debugPrintStats(): void {
        console.log('[AssetStore] stats', this.stats());
        console.table(this.entries());
    }

    /** 创建并启动一个条目的加载 Promise（含取消 / 失败 / 生命周期处理）。 */
    private _createEntry<T extends Asset>(
        key: string,
        factory: (context: AssetCreateContext) => Promise<T>,
        options: AssetStoreOptions<T>,
        cached: boolean
    ): StoreEntry {
        const controller = new AbortController();
        const scheduler = options.scheduler === null
            ? this._scheduler
            : options.scheduler ?? this._scheduler;

        const entry: StoreEntry = {
            key,
            controller,
            destroy: asset => {
                const destroy = options.destroy;
                if (destroy) {
                    destroy(asset as T);
                    return;
                }
                defaultAssetDestroy(asset);
            },
            recreate: options.recreate
                ? asset => options.recreate!(asset as T)
                : undefined,
            cacheMode: options.cache ?? ASSET_CACHE_MODE.AUTO,
            cached,
            assetType: options.assetType ?? ASSET_TYPE.BINARY,
            onProgress: options.onProgress,
            fetch: options.fetch ?? this._fetch,
            scheduler,
            resolver: options.resolver ?? this._resolver,
            bytes: Math.max(0, options.bytes ?? 0),
            promise: Promise.resolve(null as unknown as Asset),
            asset: null,
            state: ASSET_STATE.LOADING,
            refCount: 0,
            waiters: 0,
            idleTimer: null,
            evictOnZero: false,
            released: false,
            error: null,
        };

        const context: AssetCreateContext = {
            signal: controller.signal,
            fetch: entry.fetch,
            scheduler: entry.scheduler,
            resolver: entry.resolver,
            report: progress => this._report(entry, progress),
        };

        entry.promise = (async () => {
            try {
                const asset = await factory(context);
                if (entry.released) {
                    this._destroyAsset(entry, asset);
                    throw createAbortError('AssetStore 已销毁');
                }
                entry.asset = asset;
                entry.state = ASSET_STATE.READY;
                this._bindAsset(entry, asset);
                if (entry.waiters === 0) {
                    this._destroyEntry(entry);
                }
                return asset;
            } catch (error) {
                entry.state = ASSET_STATE.FAILED;
                entry.error = error;
                if (!entry.cached) {
                    this._allEntries.delete(entry);
                } else {
                    this._enforceMaxEntries();
                }
                throw error;
            }
        })();

        // 即使所有 waiter 都取消，也要吞掉 store 内部的 rejection，避免 unhandled rejection。
        void entry.promise.catch(() => { });

        this._allEntries.add(entry);
        if (cached) {
            this._entries.set(key, entry);
        }
        return entry;
    }

    /** 包装一次获取请求（处理取消 / 引用保留 / 错误传递）。 */
    private _trackWaiter<T extends Asset>(
        entry: StoreEntry,
        signal?: AbortSignal
    ): Promise<T> {
        entry.waiters++;

        return new Promise<T>((resolve, reject) => {
            let settled = false;
            let onAbort: (() => void) | null = null;

            const cleanup = () => {
                if (signal && onAbort) {
                    signal.removeEventListener('abort', onAbort);
                }
            };
            const finish = (action: () => void) => {
                if (settled) return;
                settled = true;
                entry.waiters--;
                cleanup();
                action();
            };

            const abortHandler = () => {
                finish(() => {
                    reject(createAbortError());
                    if (entry.waiters === 0 && entry.state === ASSET_STATE.LOADING) {
                        entry.controller.abort();
                        this._allEntries.delete(entry);
                        if (entry.cached) {
                            this._entries.delete(entry.key);
                        }
                    }
                });
            };
            onAbort = abortHandler;

            if (signal) {
                if (signal.aborted) {
                    abortHandler();
                    return;
                }
                signal.addEventListener('abort', abortHandler, { once: true });
            }

            entry.promise.then(asset => {
                finish(() => {
                    try {
                        if (entry.state === ASSET_STATE.RELEASED || entry.asset !== asset) {
                            reject(createAbortError('资产已释放'));
                            return;
                        }
                        this.retain(asset);
                        resolve(asset as T);
                    } catch (error) {
                        reject(error);
                    }
                });
            }, error => {
                finish(() => reject(error));
            });
        });
    }

    /** 归一化进度数据并派发给条目级 / 全局回调。 */
    private _report(
        entry: StoreEntry,
        progress: Omit<AssetProgress, 'key' | 'type'>
    ): void {
        const loaded = Number.isFinite(progress.loaded) ? progress.loaded : 0;
        const total = Number.isFinite(progress.total) ? progress.total : 0;
        const ratio = Number.isFinite(progress.ratio)
            ? progress.ratio
            : (total > 0 ? loaded / total : 0);
        const event: AssetProgress = {
            key: entry.key,
            type: entry.assetType,
            phase: progress.phase,
            loaded,
            total,
            ratio: clamp01(ratio),
            item: progress.item,
        };
        entry.onProgress?.(event);
        this._onProgress?.(event);
    }

    /** 把资产与条目绑定：写 assetKey / assetType，并覆写 retain / release 指向本 Store。 */
    private _bindAsset(entry: StoreEntry, asset: Asset): void {
        this._assetEntries.set(asset, entry);

        try {
            const existingKey = (asset as { assetKey?: string }).assetKey;
            if (existingKey && existingKey !== entry.key) {
                console.warn(
                    `[AssetStore] 资产已有 assetKey (${existingKey})，与 Store key (${entry.key}) 不一致`
                );
            } else if (!existingKey) {
                Object.defineProperty(asset, 'assetKey', {
                    configurable: true,
                    enumerable: false,
                    value: entry.key,
                });
            }
        } catch (error) {
            console.warn(`[AssetStore] 无法写入 assetKey: ${entry.key}`, error);
        }

        try {
            if (!(asset as { assetType?: ASSET_TYPE }).assetType) {
                Object.defineProperty(asset, 'assetType', {
                    configurable: true,
                    enumerable: false,
                    value: entry.assetType,
                });
            }
        } catch (error) {
            console.warn(`[AssetStore] 无法写入 assetType: ${entry.key}`, error);
        }

        const store = this;
        try {
            Object.defineProperty(asset, 'retain', {
                configurable: true,
                enumerable: false,
                writable: true,
                value: () => store.retain(asset),
            });
            Object.defineProperty(asset, 'release', {
                configurable: true,
                enumerable: false,
                writable: true,
                value: () => store.release(asset),
            });
        } catch (error) {
            console.warn(`[AssetStore] 无法绑定资产生命周期: ${entry.key}`, error);
        }
    }

    /** 解绑并销毁单个资产（失败时仅告警）。 */
    private _destroyAsset(entry: StoreEntry, asset: Asset): void {
        this._assetEntries.delete(asset);
        try {
            entry.destroy(asset);
        } catch (error) {
            console.warn(`[AssetStore] 销毁资产失败: ${entry.key}`, error);
        }
    }

    /** 标记条目释放、清理计时器，并销毁其资产（无资产时中止在途加载）。 */
    private _destroyEntry(entry: StoreEntry): void {
        if (entry.state === ASSET_STATE.RELEASED) return;
        entry.state = ASSET_STATE.RELEASED;
        entry.released = true;

        if (entry.idleTimer) {
            clearTimeout(entry.idleTimer);
            entry.idleTimer = null;
        }
        if (entry.cached) {
            this._entries.delete(entry.key);
        }
        this._allEntries.delete(entry);

        const asset = entry.asset;
        entry.asset = null;
        if (asset) {
            this._destroyAsset(entry, asset);
        } else {
            entry.controller.abort();
        }
    }

    /** 超过条目上限时，按「零引用且非加载中」的条目进行淘汰。 */
    private _enforceMaxEntries(): void {
        if (this._maxEntries <= 0 || this._entries.size <= this._maxEntries) {
            return;
        }
        for (const entry of this._entries.values()) {
            if (this._entries.size <= this._maxEntries) break;
            if (entry.refCount === 0 && entry.state !== ASSET_STATE.LOADING) {
                this._destroyEntry(entry);
            }
        }
    }
}
