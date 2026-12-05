import { ASSET_ERROR_PHASE, AssetLoadError } from '../asset-error';
import { ASSET_LOAD_PHASE } from '../asset-types';
import type {
    Asset,
    AssetDescriptor,
    AssetFetch,
    RetryPolicy,
    ASSET_TYPE,
} from '../asset-types';
import type {
    AssetCreateContext,
    AssetLoadOptions,
    AssetLoader,
    AssetResolver,
    AssetScheduler,
} from '../asset-loader';
import { buildAssetKey } from '../core/asset-key';
import { readResponseArrayBuffer } from '../core/asset-fetch';
import { isAbortError } from '../core/abort';
import { globalAssetScheduler } from '../core/asset-scheduler';
import { AssetStore } from '../core/asset-store';

export interface AbstractAssetLoaderConfig {
    /** 共享缓存；默认 AssetStore.global */
    store?: AssetStore;
    /** 相对 URL 基准目录 */
    baseUrl?: string;
    fetch?: AssetFetch;
    scheduler?: AssetScheduler;
    /** 依赖资产解析器（glTF 等需要）；普通 Loader 可省略 */
    resolver?: AssetResolver;
    retry?: RetryPolicy;
    timeoutMs?: number;
    headers?: HeadersInit;
}

const defaultFetch: AssetFetch = (url, init) => {
    if (typeof fetch !== 'function') {
        return Promise.reject(new Error('[AssetLoader] 当前环境不支持 fetch'));
    }
    return fetch(url, init);
};

/**
 * Loader 基类。
 *
 * 子类只实现 create/destroy/recreate，缓存、去重、引用计数全部交给 AssetStore。
 * 这样分散入口（Loader.load）与统一入口（AssetSystem.load）天然共享同一份缓存。
 */
export abstract class AbstractAssetLoader<
    K extends ASSET_TYPE,
    V extends Asset
> implements AssetLoader<K, V> {
    public abstract readonly type: K;
    public readonly extensions?: readonly string[];
    public readonly mimeTypes?: readonly string[];

    public readonly store: AssetStore;
    protected readonly baseUrl?: string;
    protected readonly resolver?: AssetResolver;

    private readonly _fetch: AssetFetch;
    private readonly _scheduler: AssetScheduler;
    private readonly _retry?: RetryPolicy;
    private readonly _timeoutMs: number;
    private readonly _headers?: HeadersInit;

    protected constructor(config: AbstractAssetLoaderConfig = {}) {
        this.store = config.store ?? AssetStore.global;
        this.baseUrl = config.baseUrl;
        this.resolver = config.resolver;
        this._fetch = config.fetch ?? defaultFetch;
        this._scheduler = config.scheduler ?? globalAssetScheduler;
        this._retry = config.retry;
        this._timeoutMs = Math.max(0, config.timeoutMs ?? 0);
        this._headers = config.headers;
    }

    public async load(
        descriptor: AssetDescriptor<K>,
        options: AssetLoadOptions = {}
    ): Promise<V> {
        const key = this.buildKey(descriptor);
        const signal = descriptor.signal ?? options.signal;

        try {
            return await this.store.acquire(
                key,
                context => this.create(descriptor, context),
                {
                    assetType: this.type,
                    cache: descriptor.cache,
                    signal,
                    onProgress: options.onProgress,
                    fetch: this._wrapFetch(options),
                    scheduler: options.scheduler === undefined
                        ? this._scheduler
                        : options.scheduler,
                    resolver: this.resolver,
                    destroy: asset => this.destroy(asset),
                    recreate: asset => this.recreate(asset),
                    bytes: this.estimateBytes(descriptor),
                }
            );
        } catch (error) {
            throw this.normalizeError(error, key, descriptor);
        }
    }

    public canLoad(descriptor: AssetDescriptor<K>): boolean {
        return descriptor.type === this.type;
    }

    public peek(key: string): V | null {
        return this.store.peek<V>(key);
    }

    public abstract create(
        descriptor: AssetDescriptor<K>,
        context: AssetCreateContext
    ): Promise<V>;

    /** 默认回退到资产的 destroy()；具体 Loader 可覆盖以释放额外资源。 */
    public destroy(asset: V): void {
        const candidate = asset as V & { destroy?: () => void };
        if (typeof candidate.destroy === 'function') {
            candidate.destroy();
        }
    }

    /** 默认无操作；GPU/媒体资源在后续 Phase 覆盖。 */
    public recreate(_asset: V): void | Promise<void> {
        // no-op
    }

    /** 估算字节数；后续 Loader 可覆盖。 */
    protected estimateBytes(_descriptor: AssetDescriptor<K>): number {
        return 0;
    }

    /**
     * 自动 key 构造。
     * 显式 descriptor.key 优先；否则使用 buildAssetKey + Loader 级后缀。
     */
    protected buildKey(descriptor: AssetDescriptor<K>): string {
        if (descriptor.key) return descriptor.key;
        const base = buildAssetKey(descriptor, { baseUrl: this.baseUrl });
        const suffix = this.keySuffix();
        return suffix ? `${base}|${suffix}` : base;
    }

    /** Loader 级配置对输出有影响时，覆盖此方法追加稳定的标识。 */
    protected keySuffix(): string {
        return '';
    }

    private _wrapFetch(options: AssetLoadOptions): AssetFetch {
        const baseFetch = this._fetch;
        const retry = options.retry ?? this._retry;
        const timeoutMs = options.timeoutMs ?? this._timeoutMs;
        const baseUrl = this.baseUrl;
        const headers = this._headers;

        return (url, init) => baseFetch(url, {
            ...init,
            retry: init?.retry ?? retry,
            timeoutMs: init?.timeoutMs ?? timeoutMs,
            baseUrl: init?.baseUrl ?? baseUrl,
            headers: init?.headers ?? headers,
        });
    }

    protected keyOf(descriptor: AssetDescriptor<K>): string {
        return descriptor.key ?? descriptor.url;
    }

    protected createError(
        phase: ASSET_ERROR_PHASE,
        message: string,
        descriptor: AssetDescriptor<K>,
        originalError?: unknown,
        retryable = false
    ): AssetLoadError {
        return new AssetLoadError({
            key: this.keyOf(descriptor),
            assetType: this.type,
            phase,
            message,
            originalError,
            retryable,
        });
    }

    protected normalizeError(
        error: unknown,
        key: string,
        descriptor: AssetDescriptor<K>
    ): unknown {
        if (isAbortError(error)) return error;
        if (error instanceof AssetLoadError) return error;

        const message = error instanceof Error ? error.message : String(error);
        return new AssetLoadError({
            key,
            assetType: this.type,
            phase: ASSET_ERROR_PHASE.UNKNOWN,
            message: `加载 ${descriptor.url} 失败: ${message}`,
            originalError: error,
        });
    }

    protected async fetchResponse(
        descriptor: AssetDescriptor<K>,
        context: AssetCreateContext
    ): Promise<Response> {
        const source = descriptor.source;
        const url = source?.kind === 'url' ? source.url : descriptor.url;
        const response = await context.fetch(url, { signal: context.signal });

        if (!response.ok) {
            throw this.createError(
                ASSET_ERROR_PHASE.FETCH,
                `加载 ${url} 失败: ${response.status} ${response.statusText}`,
                descriptor,
                undefined,
                response.status === 408
                    || response.status === 425
                    || response.status === 429
                    || response.status >= 500
            );
        }

        return response;
    }

    /**
     * 读取描述符对应的字节：
     * - data 源直接复制；
     * - url 源走 fetch + 流式进度；
     * - ImageBitmap 源不支持。
     */
    protected async readBytes(
        descriptor: AssetDescriptor<K>,
        context: AssetCreateContext
    ): Promise<ArrayBuffer> {
        const source = descriptor.source;

        if (source?.kind === 'data') {
            const copy = new Uint8Array(source.data.byteLength);
            copy.set(source.data);
            context.report({
                phase: ASSET_LOAD_PHASE.DECODE,
                loaded: copy.byteLength,
                total: copy.byteLength,
                ratio: 1,
            });
            return copy.buffer;
        }

        if (source?.kind === 'bitmap') {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                '文本/JSON/二进制 Loader 不支持 ImageBitmap 源',
                descriptor
            );
        }

        const response = await this.fetchResponse(descriptor, context);
        return readResponseArrayBuffer(response, (loaded, total) => {
            context.report({
                phase: ASSET_LOAD_PHASE.DOWNLOAD,
                loaded,
                total,
                ratio: total > 0 ? loaded / total : 0,
            });
        }, response.url);
    }

    protected reportDone(context: AssetCreateContext, byteLength: number): void {
        context.report({
            phase: ASSET_LOAD_PHASE.DONE,
            loaded: byteLength,
            total: byteLength,
            ratio: 1,
        });
    }
}
