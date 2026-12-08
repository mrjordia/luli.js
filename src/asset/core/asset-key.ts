import type { AssetDescriptor } from '../asset-types';

/** 资产键生成选项。 */
export interface AssetKeyOptions {
    /** 相对 URL 的基准目录；默认使用 document.baseURI / location.href */
    baseUrl?: string;
}

function getDocumentBase(): string {
    if (typeof document !== 'undefined' && document.baseURI) {
        return document.baseURI;
    }
    if (typeof location !== 'undefined' && location.href) {
        return location.href;
    }
    return 'http://localhost/';
}

/**
 * URL 归一化：解析为绝对地址并去掉 hash。
 * 解析失败时原样返回，便于 data URI 或自定义协议。
 */
export function normalizeAssetUrl(url: string, baseUrl?: string): string {
    if (!url) return url;
    try {
        const parsed = new URL(url, baseUrl ?? getDocumentBase());
        parsed.hash = '';
        return parsed.href;
    } catch {
        return url;
    }
}

/** 兼容简短命名。 */
export const normalizeUrl = normalizeAssetUrl;

/** FNV-1a 32 位哈希，输出 base36。 */
export function hashString(value: string): string {
    let hash = 0x811c9dc5;
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(36);
}

/** 字节哈希，用于 data / typed array 源。 */
export function hashBytes(bytes: Uint8Array): string {
    let hash = 0x811c9dc5;
    for (let i = 0; i < bytes.byteLength; i++) {
        hash ^= bytes[i];
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(36);
}

function stringifyValue(value: unknown, seen: WeakSet<object>): string {
    if (value === null) return 'null';

    const type = typeof value;
    if (type === 'undefined') return 'undefined';
    if (type === 'string') return JSON.stringify(value);
    if (type === 'number' || type === 'boolean' || type === 'bigint') {
        return String(value);
    }
    if (type === 'function') return '"[function]"';
    if (type === 'symbol') return '"[symbol]"';

    if (value instanceof Date) return JSON.stringify(value.toISOString());
    if (value instanceof RegExp) return JSON.stringify(value.toString());
    if (typeof AbortSignal !== 'undefined' && value instanceof AbortSignal) {
        return '"[abort-signal]"';
    }
    if (typeof ImageBitmap !== 'undefined' && value instanceof ImageBitmap) {
        return `[image-bitmap:${value.width}x${value.height}]`;
    }

    if (value instanceof ArrayBuffer) {
        return `[array-buffer:${value.byteLength}:${hashBytes(new Uint8Array(value))}]`;
    }
    if (ArrayBuffer.isView(value)) {
        const view = value as ArrayBufferView;
        const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
        return `[${value.constructor.name}:${view.byteLength}:${hashBytes(bytes)}]`;
    }

    if (Array.isArray(value)) {
        return `[${value.map(item => stringifyValue(item, seen)).join(',')}]`;
    }

    if (type === 'object') {
        const objectValue = value as object;
        if (seen.has(objectValue)) return '"[circular]"';
        seen.add(objectValue);
        const record = objectValue as Record<string, unknown>;
        const keys = Object.keys(record).sort();
        const parts: string[] = [];
        for (const key of keys) {
            const item = record[key];
            if (item === undefined || typeof item === 'function' || typeof item === 'symbol') {
                continue;
            }
            parts.push(`${JSON.stringify(key)}:${stringifyValue(item, seen)}`);
        }
        seen.delete(objectValue);
        return `{${parts.join(',')}}`;
    }

    return '"[unknown]"';
}

/** 稳定序列化：对象 key 排序、跳过函数/undefined、处理循环引用。 */
export function stableStringify(value: unknown): string {
    return stringifyValue(value, new WeakSet<object>());
}

/**
 * 生成缓存 key。
 *
 * - 显式 key 优先；
 * - data 源按 mime + 字节哈希生成；
 * - ImageBitmap 源必须显式提供 key；
 * - 普通 URL 使用 type + 归一化 URL + options 哈希。
 */
export function buildAssetKey(
    descriptor: AssetDescriptor,
    options: AssetKeyOptions = {}
): string {
    if (descriptor.key) return descriptor.key;

    const source = descriptor.source;
    if (source?.kind === 'data') {
        return [
            descriptor.type,
            'data',
            source.mimeType ?? 'application/octet-stream',
            hashBytes(source.data),
        ].join(':');
    }
    if (source?.kind === 'bitmap') {
        throw new Error('[AssetKey] ImageBitmap 源必须显式提供 descriptor.key');
    }

    const rawUrl = source?.kind === 'url' && source.url
        ? source.url
        : descriptor.url;
    if (!rawUrl) {
        throw new Error('[AssetKey] descriptor.url 不能为空');
    }

    const normalized = normalizeAssetUrl(rawUrl, options.baseUrl);
    const keyUrl = normalized.startsWith('data:')
        ? `data:${hashString(normalized)}`
        : normalized;
    const optionsHash = hashString(stableStringify(descriptor.options));

    return `${descriptor.type}:${keyUrl}:${optionsHash}`;
}
