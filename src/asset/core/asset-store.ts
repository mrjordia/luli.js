import type { Asset, AssetFetch, AssetProgress, AssetSystemStats } from '../asset-types';
import { ASSET_CACHE_MODE, ASSET_STATE, ASSET_TYPE } from '../asset-types';
import type {
    AssetCreateContext,
    AssetResolver,
    AssetScheduler,
} from '../asset-loader';

/**
 * AssetStore 配置。
 * Phase 1 实现读取这些配置；所有字段都有默认值。
 */
export interface AssetStoreConfig {
    /** 引用归零后延迟销毁；0 表示立即销毁 */
    idleReleaseMs?: number;
    /** 条目上限，超过后优先淘汰空闲条目；0 表示不限制 */
    maxEntries?: number;
    /** 默认 fetch；供 AssetCreateContext 使用 */
    fetch?: AssetFetch;
    /** 默认调度器；供 AssetCreateContext 使用 */
    scheduler?: AssetScheduler;
    /** 默认依赖解析器；具体 Loader 可在 acquire 时覆盖 */
    resolver?: AssetResolver;
    /** 全局进度回调 */
    onProgress?: (progress: AssetProgress) => void;
}

/**
 * 单次 acquire 的选项。
 * destroy 由具体 Loader 提供；未提供时回退到资产的 destroy()（若存在）。
 */
export interface AssetStoreOptions<T extends Asset = Asset> {
    assetType?: ASSET_TYPE;
    cache?: ASSET_CACHE_MODE;
    signal?: AbortSignal;
    onProgress?: (progress: AssetProgress) => void;
    fetch?: AssetFetch;
    /** 传 null 表示使用默认调度器 */
    scheduler?: AssetScheduler | null;
    resolver?: AssetResolver;
    destroy?: (asset: T) => void;
    recreate?: (asset: T) => void | Promise<void>;
    /** 估算字节数，用于 stats；未知时保持 0 */
    bytes?: number;
}

/** 缓存条目只读快照，用于调试与统计。 */
export interface AssetStoreEntrySnapshot {
    readonly key: string;
    readonly assetKey: string;
    readonly assetType: ASSET_TYPE;
    readonly state: ASSET_STATE;
    readonly refCount: number;
    readonly bytes: number;
}

/**
 * 双入口共享的缓存与引用计数核心。
 *
 * 重要约束：
 * - AssetLoader.load() 与 AssetSystem.load() 必须使用同一个 store 实例（默认 global）；
 * - 任何 Loader 不得自行维护 Map 缓存；
 * - acquire() 内部完成 in-flight Promise 去重，并给调用方 +1 引用。
 */
export interface IAssetStore {
    configure(config: AssetStoreConfig): void;

    acquire<T extends Asset>(
        key: string,
        factory: (context: AssetCreateContext) => Promise<T>,
        options?: AssetStoreOptions<T>
    ): Promise<T>;

    /** 查看已缓存资产，不增加引用 */
    peek<T extends Asset>(key: string): T | null;

    /** 增加一次引用；用于 AssetScope / 生命周期包装 */
    retain<T extends Asset>(asset: T): T;

    /** 释放一次引用；归零后按 idleReleaseMs 决定立即销毁或延迟销毁 */
    release(asset: Asset): void;

    /** 强制移出缓存；引用未归零时先标记，归零后销毁 */
    evict(key: string): void;

    stats(): AssetSystemStats;

    /** 当前缓存条目快照 */
    entries(): readonly AssetStoreEntrySnapshot[];

    /** 设备丢失恢复等场景下重建单个条目 */
    recreate(key: string): Promise<void>;

    /** 销毁全部条目；忽略引用计数 */
    destroy(): void;
}

export { AssetStore } from './asset-store-impl';

