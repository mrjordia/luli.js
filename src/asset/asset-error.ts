import { ASSET_TYPE } from './asset-types';

/** 错误发生的阶段，用于决定是否重试以及对外提示。 */
export enum ASSET_ERROR_PHASE {
    QUEUE = 'queue',
    FETCH = 'fetch',
    PARSE = 'parse',
    DECODE = 'decode',
    DEPENDENCY = 'dependency',
    UNKNOWN = 'unknown',
}

/** 资产加载错误配置。 */
export interface AssetLoadErrorConfig {
    key: string;
    assetType: ASSET_TYPE;
    phase: ASSET_ERROR_PHASE;
    message: string;
    /** 默认 false；网络错误与 5xx 由加载层标记为 true */
    retryable?: boolean;
    originalError?: unknown;
}

/**
 * 资源加载统一错误。
 * 不直接使用 Error.cause，避免与不同 lib 版本的 cause 定义冲突。
 */
export class AssetLoadError extends Error {
    public readonly key: string;
    public readonly assetType: ASSET_TYPE;
    public readonly phase: ASSET_ERROR_PHASE;
    public readonly retryable: boolean;
    public readonly originalError: unknown;

    constructor(config: AssetLoadErrorConfig) {
        super(config.message);
        this.name = 'AssetLoadError';
        this.key = config.key;
        this.assetType = config.assetType;
        this.phase = config.phase;
        this.retryable = config.retryable ?? false;
        this.originalError = config.originalError;
    }
}
