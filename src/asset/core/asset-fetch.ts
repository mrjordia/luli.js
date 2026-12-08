import type {
    AssetFetch,
    AssetFetchProgress,
    AssetFetchRequest,
    RetryPolicy,
} from '../asset-types';
import { abortableSleep, isAbortError } from './abort';
import { normalizeAssetUrl } from './asset-key';

/** AssetFetch 配置（baseUrl / 重试 / 超时等）。 */
export interface AssetFetchConfig {
    /** 相对 URL 的基准目录 */
    baseUrl?: string;
    /** 可注入的 fetch 实现，便于测试或接入统一网络层 */
    fetchImpl?: typeof fetch;
    /** 默认重试策略 */
    retry?: RetryPolicy;
    /** 默认超时，毫秒；0 表示不超时 */
    timeoutMs?: number;
    /** 默认请求头 */
    headers?: HeadersInit;
}

interface RequestSignal {
    readonly signal: AbortSignal;
    cleanup(): void;
}

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

function getContentLength(response: Response): number {
    const raw = response.headers.get('content-length');
    if (!raw) return 0;
    const total = Number(raw);
    return Number.isFinite(total) && total > 0 ? total : 0;
}

function notifyProgress(
    onProgress: AssetFetchProgress | undefined,
    loaded: number,
    total: number,
    url: string
): void {
    if (!onProgress) return;
    try {
        onProgress(loaded, total, url);
    } catch (error) {
        console.warn('[AssetFetch] 进度回调异常', error);
    }
}

/**
 * 读取 Response 并上报字节进度。
 * 供 AssetFetcher 与 Loader 复用。
 */
export async function readResponseArrayBuffer(
    response: Response,
    onProgress?: AssetFetchProgress,
    url = ''
): Promise<ArrayBuffer> {
    const total = getContentLength(response);

    if (!response.body) {
        const buffer = await response.arrayBuffer();
        notifyProgress(onProgress, buffer.byteLength, total || buffer.byteLength, url);
        return buffer;
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (!value) continue;
            chunks.push(value);
            loaded += value.byteLength;
            notifyProgress(onProgress, loaded, total, url);
        }
    } finally {
        try {
            reader.releaseLock();
        } catch {
            // 读取失败时 releaseLock 可能抛错，忽略即可
        }
    }

    if (chunks.length === 0) return new ArrayBuffer(0);

    const merged = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return merged.buffer;
}

function defaultFetchImpl(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    if (typeof fetch !== 'function') {
        return Promise.reject(new Error('[AssetFetch] 当前环境不支持 fetch'));
    }
    return fetch(input, init);
}

function createRequestSignal(
    external: AbortSignal | null | undefined,
    timeoutMs: number
): RequestSignal {
    const controller = new AbortController();
    const listeners: Array<{ signal: AbortSignal; handler: () => void }> = [];
    let timer: ReturnType<typeof setTimeout> | null = null;

    if (external) {
        if (external.aborted) {
            controller.abort();
        } else {
            const handler = () => controller.abort();
            external.addEventListener('abort', handler, { once: true });
            listeners.push({ signal: external, handler });
        }
    }

    if (timeoutMs > 0) {
        timer = setTimeout(() => controller.abort(), timeoutMs);
    }

    return {
        signal: controller.signal,
        cleanup: () => {
            if (timer) {
                clearTimeout(timer);
                timer = null;
            }
            for (const listener of listeners) {
                listener.signal.removeEventListener('abort', listener.handler);
            }
            listeners.length = 0;
        },
    };
}

/**
 * AssetFetch 默认实现。
 *
 * `fetch` 属性符合 AssetFetch 契约；`request` / `arrayBuffer` 提供进度、
 * 重试、超时与流式读取能力，供具体 Loader 使用。
 */
export class AssetFetcher {
    public readonly fetch: AssetFetch;
    private readonly _baseUrl?: string;
    private readonly _fetchImpl: typeof fetch;
    private readonly _retry?: RetryPolicy;
    private readonly _timeoutMs: number;
    private readonly _headers?: HeadersInit;

    constructor(config: AssetFetchConfig = {}) {
        this._baseUrl = config.baseUrl;
        this._fetchImpl = config.fetchImpl ?? defaultFetchImpl;
        this._retry = config.retry;
        this._timeoutMs = Math.max(0, config.timeoutMs ?? 0);
        this._headers = config.headers;
        this.fetch = (url, init) => this.request(url, init);
    }

    public async request(url: string, init: AssetFetchRequest = {}): Promise<Response> {
        const {
            onProgress: _onProgress,
            retry: retryOption,
            timeoutMs: timeoutOption,
            baseUrl: baseUrlOption,
            ...requestInit
        } = init;

        const target = normalizeAssetUrl(url, baseUrlOption ?? this._baseUrl);
        const retry = retryOption ?? this._retry ?? { attempts: 1, delayMs: 0 };
        const attempts = Math.max(1, Math.floor(retry.attempts || 1));
        const timeoutMs = Math.max(0, timeoutOption ?? this._timeoutMs);
        const headers = this._mergeHeaders(requestInit.headers);
        let lastError: unknown = null;

        for (let attempt = 0; attempt < attempts; attempt++) {
            const requestSignal = createRequestSignal(requestInit.signal, timeoutMs);
            try {
                const response = await this._fetchImpl(target, {
                    ...requestInit,
                    headers,
                    signal: requestSignal.signal,
                });
                requestSignal.cleanup();

                const isLast = attempt + 1 >= attempts;
                if (RETRYABLE_STATUS.has(response.status) && !isLast) {
                    const error = new Error(`HTTP ${response.status}`) as Error & { status?: number };
                    error.status = response.status;
                    if (retry.shouldRetry && retry.shouldRetry(error, attempt + 1) === false) {
                        return response;
                    }
                    await abortableSleep(this._delay(retry, attempt), requestInit.signal);
                    continue;
                }

                return response;
            } catch (error) {
                requestSignal.cleanup();
                if (isAbortError(error)) throw error;

                lastError = error;
                const isLast = attempt + 1 >= attempts;
                if (isLast) throw error;
                if (retry.shouldRetry && retry.shouldRetry(error, attempt + 1) === false) {
                    throw error;
                }
                await abortableSleep(this._delay(retry, attempt), requestInit.signal);
            }
        }

        throw lastError ?? new Error('[AssetFetch] 请求失败');
    }

    public async arrayBuffer(url: string, init: AssetFetchRequest = {}): Promise<ArrayBuffer> {
        const response = await this.request(url, init);
        return this.readArrayBuffer(response, init.onProgress, url);
    }

    public async text(url: string, init: AssetFetchRequest = {}): Promise<string> {
        const response = await this.request(url, init);
        return response.text();
    }

    public async json<T = unknown>(url: string, init: AssetFetchRequest = {}): Promise<T> {
        const response = await this.request(url, init);
        return response.json() as Promise<T>;
    }

    /**
     * 流式读取响应并上报字节进度。
     * body 不可用时退回 response.arrayBuffer()。
     */
    public async readArrayBuffer(
        response: Response,
        onProgress?: AssetFetchProgress,
        url = ''
    ): Promise<ArrayBuffer> {
        return readResponseArrayBuffer(response, onProgress, url);
    }

    private _mergeHeaders(init?: HeadersInit): Headers {
        const headers = new Headers(this._headers);
        if (init) {
            new Headers(init).forEach((value, key) => headers.set(key, value));
        }
        return headers;
    }

    private _delay(retry: RetryPolicy, attempt: number): number {
        const base = Math.max(0, retry.delayMs);
        const factor = Math.max(0, retry.backoff ?? 1);
        return base * Math.pow(factor, attempt);
    }
}

/** 快速创建符合 AssetFetch 契约的函数。 */
export function createAssetFetch(config: AssetFetchConfig = {}): AssetFetch {
    return new AssetFetcher(config).fetch;
}

