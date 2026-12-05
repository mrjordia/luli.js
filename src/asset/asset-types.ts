import type { ANIMATION_WRAP } from '../constant';
import type { TextureCreateOptions } from '../texture/texture-options';

/**
 * 资产类型。
 * 注意：与 RESOURCE_TYPE（GPU 资源类型）区分；本枚举描述“用户可加载内容”。
 * Phase 0 仅定义契约，不包含加载实现。
 */
export enum ASSET_TYPE {
    MODEL = 'model',
    IMAGE = 'image',
    /** HDR 环境贴图（.hdr / RGBE，ADR-0003 Phase 1） */
    HDR = 'hdr',
    VIDEO = 'video',
    AUDIO = 'audio',
    JSON = 'json',
    TEXT = 'text',
    BINARY = 'binary',
}

/** 资产在缓存中的状态。 */
export enum ASSET_STATE {
    /** 引用归零、仍在缓存中等待 idle 释放 */
    IDLE = 'idle',
    LOADING = 'loading',
    READY = 'ready',
    FAILED = 'failed',
    RELEASED = 'released',
}

/** 缓存策略。 */
export enum ASSET_CACHE_MODE {
    /** 默认：命中缓存复用，引用归零后按 AssetStore 配置延迟销毁 */
    AUTO = 'auto',
    /** 不进入缓存，每次创建新实例，调用方完全自管 */
    NONE = 'none',
    /** 常驻缓存，引用归零后也不销毁，直到显式 evict/destroy */
    KEEP_ALIVE = 'keep-alive',
}

/**
 * 重试策略。
 * 默认只对网络错误与 5xx 重试；解析/解码错误不重试。
 */
export interface RetryPolicy {
    /** 总尝试次数（含首次），至少 1 */
    attempts: number;
    /** 首次重试延迟，毫秒 */
    delayMs: number;
    /** 每次重试的延迟倍数，默认 1 */
    backoff?: number;
    /** 自定义是否重试；返回 false 时立即抛出/返回 */
    shouldRetry?: (error: unknown, attempt: number) => boolean;
}

/** 下载进度回调：loaded/total 单位字节；total 未知时为 0 */
export type AssetFetchProgress = (loaded: number, total: number, url: string) => void;

/** AssetFetch 的请求扩展；自定义字段不会传给原生 fetch */
export interface AssetFetchRequest extends RequestInit {
    onProgress?: AssetFetchProgress;
    retry?: RetryPolicy;
    timeoutMs?: number;
    /** 覆盖 AssetFetcher 的 baseUrl */
    baseUrl?: string;
}

/** 统一 fetch 签名；实现见 asset/core/asset-fetch.ts */
export type AssetFetch = (url: string, init?: AssetFetchRequest) => Promise<Response>;

/**
 * 可加载资产的最小契约。
 * 为避免与 AbstractResource.type 冲突，使用 assetType / assetKey。
 *
 * 设计决策：资产对象只承担“身份 + 引用计数”，
 * 加载状态、revision 与统计由 AssetStore 条目维护，
 * 避免与 AbstractResource.revision 语义混淆。
 */
export interface Asset {
    readonly assetKey: string;
    readonly assetType: ASSET_TYPE;
    retain(): this;
    release(): void;
}

/** 图片资产选项；Phase 3 与 ImageTexture 实现对齐。 */
export interface ImageAssetOptions extends Partial<TextureCreateOptions> {
    /** 加载失败策略，默认 'magenta' */
    fallback?: 'magenta' | 'reject';
    /** 设备丢失后重新获取来源的策略，默认 'refetch' */
    recreateSource?: 'refetch' | 'keep-data' | 'none';
}

/**
 * HDR 环境贴图资产选项（ADR-0003 Phase 1）。
 *
 * `.hdr`(RGBE) 解码为线性 float，默认上传为 `rgba16float`；
 * 需要更高保真（例如 HDR 天光数值范围极大）时可选 `rgba32float`。
 */
export interface HdrAssetOptions extends Partial<TextureCreateOptions> {
    /** 解码后是否上下翻转；默认 false（与 ImageTexture 的行序一致） */
    flipY?: boolean;
    /** 是否保留 CPU 侧 float 数据（设备恢复免下载）；默认 true */
    keepSource?: boolean;
}

/** 视频资产选项；Phase 5 实现。 */
export interface VideoAssetOptions {
    loop?: boolean;
    muted?: boolean;
    /** 加载完成是否自动播放，默认 false */
    autoplay?: boolean;
    playsInline?: boolean;
    crossOrigin?: string;
    texture?: Partial<TextureCreateOptions>;
    /** 是否由 VideoAsset 自动上传视频帧，默认 true */
    autoUpdate?: boolean;
    /** 加载失败策略，默认 'reject'；Phase 5 暂未实现 black 兜底 */
    fallback?: 'black' | 'reject';
}

/** 音频资产选项；Phase 6 实现。 */
export interface AudioAssetOptions {
    /** true 使用 HTMLAudioElement 流式播放；false 解码为 AudioBuffer，默认 false */
    streaming?: boolean;
    preload?: 'none' | 'metadata' | 'auto';
    loop?: boolean;
    volume?: number;
    crossOrigin?: string;
    /** 加载失败策略，默认 'reject' */
    fallback?: 'silent' | 'reject';
}

/**
 * 模型资产选项；Phase 4 由具体模型 Loader 解释。
 * 保持格式无关，glTF 的材质构建选项放入 formatOptions。
 */
export interface ModelAssetOptions {
    baseUrl?: string;
    maxBones?: number;
    defaultWrapMode?: ANIMATION_WRAP;
    generateTangents?: boolean;
    formatOptions?: Record<string, unknown>;
}

export interface JsonAssetOptions {
    reviver?: (key: string, value: unknown) => unknown;
}

export interface TextAssetOptions {
    encoding?: string;
}

/** 二进制资源当前没有可配置项，使用空 Record 保持映射完整。 */
export type BinaryAssetOptions = Record<string, never>;

/** ASSET_TYPE → 加载选项 */
export interface AssetOptionsMap {
    [ASSET_TYPE.MODEL]: ModelAssetOptions;
    [ASSET_TYPE.IMAGE]: ImageAssetOptions;
    [ASSET_TYPE.HDR]: HdrAssetOptions;
    [ASSET_TYPE.VIDEO]: VideoAssetOptions;
    [ASSET_TYPE.AUDIO]: AudioAssetOptions;
    [ASSET_TYPE.JSON]: JsonAssetOptions;
    [ASSET_TYPE.TEXT]: TextAssetOptions;
    [ASSET_TYPE.BINARY]: BinaryAssetOptions;
}

/**
 * 资产原始来源。
 * data / bitmap 源没有真实 URL，必须配合显式 key 使用。
 */
export type AssetSource =
    | { kind: 'url'; url: string }
    | { kind: 'data'; data: Uint8Array; mimeType?: string }
    | { kind: 'bitmap'; bitmap: ImageBitmap };

/**
 * 资产描述符。
 * url 为必填；data / ImageBitmap 等无 URL 源由具体 Loader 的专用方法提供，并要求显式 key。
 */
export interface AssetDescriptor<K extends ASSET_TYPE = ASSET_TYPE> {
    type: K;
    url: string;
    /** 覆盖自动生成的缓存 key；无 URL 源必须提供 */
    key?: string;
    options?: AssetOptionsMap[K];
    /** 替代 url 的原始来源；data/bitmap 需要显式 key */
    source?: AssetSource;
    signal?: AbortSignal;
    /** 默认 ASSET_CACHE_MODE.AUTO */
    cache?: ASSET_CACHE_MODE;
}

/** 加载阶段，用于进度上报。 */
export enum ASSET_LOAD_PHASE {
    QUEUE = 'queue',
    DOWNLOAD = 'download',
    PARSE = 'parse',
    DECODE = 'decode',
    DEPENDENCIES = 'dependencies',
    DONE = 'done',
}

export interface AssetProgress {
    key: string;
    type: ASSET_TYPE;
    phase: ASSET_LOAD_PHASE;
    /** 已处理字节；无法统计时为 0 */
    loaded: number;
    /** 总字节；无法统计时为 0 */
    total: number;
    /** 0~1；total 为 0 时由实现按条目进度计算 */
    ratio: number;
    /** 当前子项，例如 glTF 内部图片名 */
    item?: string;
}

export interface AssetBatchProgress {
    completed: number;
    total: number;
    failed: number;
    /** 0~1 */
    ratio: number;
    current?: AssetProgress;
}

/**
 * 资源系统统计。
 * Phase 0 仅定义契约；Phase 1 由 AssetStore 填充，AssetSystem.stats() 聚合返回。
 */
export interface AssetSystemStats {
    /** 缓存中的条目总数（含 loading / ready / failed / idle） */
    total: number;
    /** 正在加载的条目数 */
    loading: number;
    /** 已就绪的条目数 */
    ready: number;
    /** 加载失败的条目数 */
    failed: number;
    /** 引用归零、等待空闲释放的条目数 */
    idle: number;
    /** 估算的 CPU/GPU 字节数；无法统计时为 0 */
    totalBytes: number;
}
