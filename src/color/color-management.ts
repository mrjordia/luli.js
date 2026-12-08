import { ALPHA_MODE } from '../constant';
import { COLOR_SPACE, isColorSpace } from './color-space';
import { DEFAULT_TONE_MAPPING, TONE_MAPPING, isToneMapping } from './tone-mapping';


/**
 * 渲染颜色管线模式。
 *
 * - `LDR_SRGB`：输入解码 + tonemap + sRGB 编码（直接写 Canvas）；
 * - `HDR`：场景渲染到 rgba16float，最终由 OutputPass 统一输出；
 * - `AUTO`：支持 HDR 时用 HDR，否则 LDR_SRGB。
 */
export enum COLOR_PIPELINE_MODE {
    /** LDR：输入解码 + tonemap + sRGB 编码（直接写 Canvas）。 */
    LDR_SRGB = 'ldr-srgb',
    /** HDR：内部 rgba16float RT + Present/OutputPass。 */
    HDR = 'hdr',
    /** 自动：支持 HDR 时用 HDR，否则 LDR_SRGB。 */
    AUTO = 'auto',
}

/**
 * 当前只支持 `rgba16float`；其他 HDR 格式以后再扩展。
 * 该约束同时用于配置归一化与后续设备能力探测。
 */
export const SUPPORTED_HDR_COLOR_FORMATS = ['rgba16float'] as const;
/** 支持的 HDR 颜色格式（`rgba16float` / `rgba32float`）。 */
export type HdrColorFormat = typeof SUPPORTED_HDR_COLOR_FORMATS[number];
/** 默认 HDR 颜色格式（`rgba16float`）。 */
export const DEFAULT_HDR_COLOR_FORMAT: HdrColorFormat = 'rgba16float';

/**
 * 颜色管理 / HDR / 色调映射配置（用户可传 Partial）。
 */
export interface ColorManagementConfig {
    /** 管线模式；默认 `AUTO`。 */
    mode: COLOR_PIPELINE_MODE;
    /** 工作空间；当前只支持 `LINEAR_SRGB`。 */
    workingColorSpace: COLOR_SPACE;
    /** 输出空间；当前只支持 `SRGB`。 */
    outputColorSpace: COLOR_SPACE;
    /** 未显式声明 colorSpace 的输入颜色默认空间；默认 `SRGB`。 */
    defaultInputColorSpace: COLOR_SPACE;
    /** HDR 场景颜色格式；当前只支持 `rgba16float`。 */
    hdrFormat: HdrColorFormat;
    /** 色调映射算子；默认 `ACES_FILMIC`。 */
    toneMapping: TONE_MAPPING;
    /** 曝光（EV）；默认 0。 */
    exposure: number;
    /** 最终输出是否 dither；默认 false。 */
    dither: boolean;
    /** HDR 不可用时是否自动回退 `LDR_SRGB`；默认 true。 */
    fallbackToLdr: boolean;
}

/** 解析后的只读配置；所有字段均有确定值。 */
export type ResolvedColorManagementConfig = Readonly<ColorManagementConfig>;

/**
 * 默认值：
 * - 管线 AUTO（支持 HDR 时 HDR，否则 LDR_SRGB）；
 * - 工作空间 LINEAR_SRGB / 输出 SRGB / 输入默认 SRGB；
 * - HDR 格式 rgba16float；
 * - 色调映射 ACES_FILMIC（默认）；
 * - 曝光 0，dither 关闭，HDR 失败回退 LDR 开启。
 */
export const DEFAULT_COLOR_MANAGEMENT: ResolvedColorManagementConfig = Object.freeze({
    mode: COLOR_PIPELINE_MODE.AUTO,
    workingColorSpace: COLOR_SPACE.LINEAR_SRGB,
    outputColorSpace: COLOR_SPACE.SRGB,
    defaultInputColorSpace: COLOR_SPACE.SRGB,
    hdrFormat: DEFAULT_HDR_COLOR_FORMAT,
    toneMapping: DEFAULT_TONE_MAPPING,
    exposure: 0,
    dither: false,
    fallbackToLdr: true,
});

/** 是否为当前支持的管线模式。 */
export function isColorPipelineMode(value: unknown): value is COLOR_PIPELINE_MODE {
    switch (value) {
        case COLOR_PIPELINE_MODE.LDR_SRGB:
        case COLOR_PIPELINE_MODE.HDR:
        case COLOR_PIPELINE_MODE.AUTO:
            return true;
        default:
            return false;
    }
}

/** 是否为当前支持的 HDR 格式。 */
export function isHdrColorFormat(value: unknown): value is HdrColorFormat {
    return value === DEFAULT_HDR_COLOR_FORMAT;
}

function finiteOr(value: unknown, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/** 只合并显式提供的字段；`undefined` 视为“未覆盖”，保证视口覆盖能正确继承上游配置。 */
function withoutUndefined<T extends object>(source?: Partial<T>): Partial<T> {
    if (!source) return {};
    const result: Partial<T> = {};
    for (const key of Object.keys(source) as (keyof T)[]) {
        const value = source[key];
        if (value !== undefined) {
            (result as any)[key] = value;
        }
    }
    return result;
}

/**
 * 解析颜色管理配置。
 *
 * - `base` 可以是默认值、Engine 配置或另一个已解析配置；
 * - `override` 优先；
 * - 显式 `undefined` 视为未覆盖；
 * - 非法值回退默认值，不抛异常。
 */
export function resolveColorManagement(
    base: Partial<ColorManagementConfig> = DEFAULT_COLOR_MANAGEMENT,
    override?: Partial<ColorManagementConfig>
): ResolvedColorManagementConfig {
    const merged = {
        ...DEFAULT_COLOR_MANAGEMENT,
        ...withoutUndefined(base),
        ...withoutUndefined(override),
    };
    const mode = isColorPipelineMode(merged.mode)
        ? merged.mode
        : DEFAULT_COLOR_MANAGEMENT.mode;
    const workingColorSpace = merged.workingColorSpace === COLOR_SPACE.LINEAR_SRGB
        ? COLOR_SPACE.LINEAR_SRGB
        : DEFAULT_COLOR_MANAGEMENT.workingColorSpace;
    const outputColorSpace = merged.outputColorSpace === COLOR_SPACE.SRGB
        ? COLOR_SPACE.SRGB
        : DEFAULT_COLOR_MANAGEMENT.outputColorSpace;
    const defaultInputColorSpace = isColorSpace(merged.defaultInputColorSpace)
        ? merged.defaultInputColorSpace
        : DEFAULT_COLOR_MANAGEMENT.defaultInputColorSpace;
    const hdrFormat = isHdrColorFormat(merged.hdrFormat)
        ? merged.hdrFormat
        : DEFAULT_COLOR_MANAGEMENT.hdrFormat;
    const toneMapping = isToneMapping(merged.toneMapping)
        ? merged.toneMapping
        : DEFAULT_COLOR_MANAGEMENT.toneMapping;
    const exposure = finiteOr(merged.exposure, DEFAULT_COLOR_MANAGEMENT.exposure);
    const dither = typeof merged.dither === 'boolean'
        ? merged.dither
        : DEFAULT_COLOR_MANAGEMENT.dither;
    const fallbackToLdr = typeof merged.fallbackToLdr === 'boolean'
        ? merged.fallbackToLdr
        : DEFAULT_COLOR_MANAGEMENT.fallbackToLdr;

    return Object.freeze({
        mode,
        workingColorSpace,
        outputColorSpace,
        defaultInputColorSpace,
        hdrFormat,
        toneMapping,
        exposure,
        dither,
        fallbackToLdr,
    });
}

/**
 * 视口级解析：Engine 配置为基，视口覆盖优先。
 * 省略 `viewport` 时完全继承 Engine 配置。
 */
export function resolveViewportColorManagement(
    engine: ResolvedColorManagementConfig,
    viewport?: Partial<ColorManagementConfig>
): ResolvedColorManagementConfig {
    return resolveColorManagement(engine, viewport);
}

/**
 * 解析 Canvas alphaMode 默认值。
 *
 * - 显式配置优先；
 * - 所有新颜色管线默认 `OPAQUE`，透明背景需显式配置。
 */
export function resolveCanvasAlphaMode(
    mode: COLOR_PIPELINE_MODE,
    configured?: ALPHA_MODE | null
): ALPHA_MODE {
    if (configured === ALPHA_MODE.OPAQUE || configured === ALPHA_MODE.PREMULTIPLIED) {
        return configured;
    }
    return ALPHA_MODE.OPAQUE;
}
