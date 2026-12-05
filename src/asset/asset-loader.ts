import type {
    Asset,
    AssetDescriptor,
    AssetFetch,
    AssetProgress,
    RetryPolicy,
    ASSET_TYPE,
} from './asset-types';
import type { AssetValueMap } from './assets';

export type { AssetFetch, RetryPolicy } from './asset-types';

/** 分散入口与统一入口共用的加载选项。 */
export interface AssetLoadOptions {
    signal?: AbortSignal;
    onProgress?: (progress: AssetProgress) => void;
    retry?: RetryPolicy;
    timeoutMs?: number;
    /** 传 null 可绕开全局并发队列 */
    scheduler?: AssetScheduler | null;
}

/** 并发调度器最小契约；Phase 1 实现见 asset/core/asset-scheduler.ts。 */
export interface AssetScheduler {
    schedule<T>(task: () => Promise<T>, signal?: AbortSignal): Promise<T>;
}

/** Loader 创建资产时拿到的上下文。 */
export interface AssetCreateContext {
    readonly signal: AbortSignal;
    readonly fetch: AssetFetch;
    readonly scheduler: AssetScheduler;
    readonly resolver: AssetResolver;
    /** 上报子阶段进度；key/type 由 AssetStore 补齐 */
    report(progress: Omit<AssetProgress, 'key' | 'type'>): void;
}

/**
 * Loader 内部加载依赖资产（例如 glTF 贴图）。
 * 依赖会使用同一个 AssetStore，从而与统一入口共享缓存与引用计数。
 */
export interface AssetResolver {
    load<K extends ASSET_TYPE>(
        descriptor: AssetDescriptor<K>,
        options?: AssetLoadOptions
    ): Promise<AssetValueMap[K]>;
    retain<T extends Asset>(asset: T): T;
    release(asset: Asset): void;
}

/** 每个类型 Loader 需要实现的纯创建逻辑，不包含缓存语义。 */
export interface AssetProvider<K extends ASSET_TYPE, V extends Asset> {
    readonly type: K;
    /** 可处理的扩展名；供 AssetSystem 按 URL 推断 Loader */
    readonly extensions?: readonly string[];
    /** 可处理的 MIME；供 AssetSystem 按响应/扩展名推断 Loader */
    readonly mimeTypes?: readonly string[];
    canLoad(descriptor: AssetDescriptor<K>): boolean;
    create(descriptor: AssetDescriptor<K>, ctx: AssetCreateContext): Promise<V>;
    destroy(asset: V): void;
    recreate?(asset: V): void | Promise<void>;
}

/**
 * 分散入口：带缓存与引用计数。
 * 实现类必须通过 AssetStore 获取/释放资产，不得自行维护缓存 Map。
 */
export interface AssetLoader<K extends ASSET_TYPE, V extends Asset>
    extends AssetProvider<K, V> {
    load(descriptor: AssetDescriptor<K>, options?: AssetLoadOptions): Promise<V>;
    /** 已缓存的资产；没有则返回 null，不增加引用 */
    peek(key: string): V | null;
}
