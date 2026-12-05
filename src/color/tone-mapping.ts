/**
 * 色调映射算子（Phase 0）。
 *
 * 默认 `ACES_FILMIC`。
 * 具体 WGSL 实现与 CPU 参考实现在 Phase 2 加入。
 */
export enum TONE_MAPPING {
    /** 不映射，仅做 sRGB 编码与钳制（UI / 调试用）。 */
    NONE = 'none',
    /** 逐通道 Reinhard：c / (1 + c)，兼容当前 MeshStandardMaterial。 */
    REINHARD = 'reinhard',
    /** 按亮度 Reinhard，保留高光色相。 */
    REINHARD_LUMINANCE = 'reinhard-luminance',
    /** Narkowicz ACES 近似，HDR 默认。 */
    ACES_FILMIC = 'aces-filmic',
    /** Hable / Uncharted2 风格 Filmic。 */
    FILMIC = 'filmic',
}

export const DEFAULT_TONE_MAPPING = TONE_MAPPING.ACES_FILMIC;

/** 写入 GPU uniform 的稳定数值 ID（不要重排）。 */
export enum TONE_MAPPING_ID {
    NONE = 0,
    REINHARD = 1,
    REINHARD_LUMINANCE = 2,
    ACES_FILMIC = 3,
    FILMIC = 4,
}

export function toToneMappingId(value: TONE_MAPPING): TONE_MAPPING_ID {
    switch (value) {
        case TONE_MAPPING.NONE: return TONE_MAPPING_ID.NONE;
        case TONE_MAPPING.REINHARD: return TONE_MAPPING_ID.REINHARD;
        case TONE_MAPPING.REINHARD_LUMINANCE: return TONE_MAPPING_ID.REINHARD_LUMINANCE;
        case TONE_MAPPING.ACES_FILMIC: return TONE_MAPPING_ID.ACES_FILMIC;
        case TONE_MAPPING.FILMIC: return TONE_MAPPING_ID.FILMIC;
        default: return TONE_MAPPING_ID.ACES_FILMIC;
    }
}

/** 是否为当前支持的色调映射算子。 */
export function isToneMapping(value: unknown): value is TONE_MAPPING {
    switch (value) {
        case TONE_MAPPING.NONE:
        case TONE_MAPPING.REINHARD:
        case TONE_MAPPING.REINHARD_LUMINANCE:
        case TONE_MAPPING.ACES_FILMIC:
        case TONE_MAPPING.FILMIC:
            return true;
        default:
            return false;
    }
}
