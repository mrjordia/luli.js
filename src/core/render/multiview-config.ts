import { COLOR_SCOPE, MULTIVIEW_RESOURCE_MODE } from './multiview-plan';

/**
 * 多视口资源策略（组级配置）。
 *
 * 把「颜色/深度是否共享」从隐式推导提升为**显式策略**，
 * 同时为后续「部分共享（颜色独立 + 深度共享）」预留字段。
 * @group 渲染管
 */
export interface MultiviewConfig {
    /**
     * 共享策略：
     * - `AUTO`（默认）：按条件自动推导；
     * - `SHARED`：请求共享；条件不满足时回退私有并记录原因 / 告警一次；
     * - `PRIVATE`：强制每视口独立目标。
     */
    resourceMode: MULTIVIEW_RESOURCE_MODE;
    /**
     * 是否共享颜色目标。
     *
     * 首期只支持「颜色 + 深度同时共享」或「同时不共享」；
     * 设为 `false` 会退化为全私有，并记录 `PARTIAL_SHARE_UNSUPPORTED`。
     */
    sharedColor: boolean;
    /**
     * 是否共享深度目标。
     *
     * 语义同 `sharedColor`；首期不支持颜色/深度分离的共享组合。
     */
    sharedDepth: boolean;
    /** 显式请求共享但条件不满足时是否输出一次告警；默认 true。 */
    warnOnFallback: boolean;
    /**
     * 颜色作用域（契约 C6）。
     *
     * - `auto`（默认）：共享成立时组级，否则视图级；
     * - `group`：要求组级统一输出参数，不一致则退出共享；
     * - `view`：颜色按视图独立 → 不共享场景目标（原因 `color-scope-view`）。
     */
    colorScope: COLOR_SCOPE;
}

/**
 * 解析后的只读配置（所有字段均有确定值）。
 * @group 渲染管
 */
export type ResolvedMultiviewConfig = Readonly<MultiviewConfig>;

/**
 * 默认值（颜色 / 深度均参与共享；回退时告警一次）。
 * @group 渲染管
 */
export const DEFAULT_MULTIVIEW_CONFIG: ResolvedMultiviewConfig = Object.freeze({
    resourceMode: MULTIVIEW_RESOURCE_MODE.AUTO,
    sharedColor: true,
    sharedDepth: true,
    warnOnFallback: true,
    colorScope: COLOR_SCOPE.AUTO,
});

/**
 * 判断值是否为合法的颜色作用域。
 * @param value 待判定值
 * @returns 合法返回 `true`
 * @group 渲染管
 */
export function isColorScope(value: unknown): value is COLOR_SCOPE {
    switch (value) {
        case COLOR_SCOPE.AUTO:
        case COLOR_SCOPE.GROUP:
        case COLOR_SCOPE.VIEW:
            return true;
        default:
            return false;
    }
}

/**
 * 判断值是否为合法的多视口资源策略。
 * @param value 待判定值
 * @returns 合法返回 `true`
 * @group 渲染管
 */
export function isMultiviewResourceMode(value: unknown): value is MULTIVIEW_RESOURCE_MODE {
    switch (value) {
        case MULTIVIEW_RESOURCE_MODE.AUTO:
        case MULTIVIEW_RESOURCE_MODE.SHARED:
        case MULTIVIEW_RESOURCE_MODE.PRIVATE:
            return true;
        default:
            return false;
    }
}

/** 只合并显式提供的字段；`undefined` 视为“未覆盖”。 */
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
 * 解析多视口策略配置。
 *
 * @remarks
 * - 非法值回退默认值，不抛异常；
 * - `undefined` 视为未覆盖，保证设备恢复等场景能继承上游配置。
 * @param base 部分配置覆盖（可含 `undefined`）
 * @returns 冻结的完整配置
 * @group 渲染管
 */
export function resolveMultiviewConfig(
    base?: Partial<MultiviewConfig>
): ResolvedMultiviewConfig {
    const merged = { ...DEFAULT_MULTIVIEW_CONFIG, ...withoutUndefined(base) };
    const resourceMode = isMultiviewResourceMode(merged.resourceMode)
        ? merged.resourceMode
        : DEFAULT_MULTIVIEW_CONFIG.resourceMode;
    const sharedColor = typeof merged.sharedColor === 'boolean'
        ? merged.sharedColor
        : DEFAULT_MULTIVIEW_CONFIG.sharedColor;
    const sharedDepth = typeof merged.sharedDepth === 'boolean'
        ? merged.sharedDepth
        : DEFAULT_MULTIVIEW_CONFIG.sharedDepth;
    const warnOnFallback = typeof merged.warnOnFallback === 'boolean'
        ? merged.warnOnFallback
        : DEFAULT_MULTIVIEW_CONFIG.warnOnFallback;
    const colorScope = isColorScope(merged.colorScope)
        ? merged.colorScope
        : DEFAULT_MULTIVIEW_CONFIG.colorScope;

    return Object.freeze({
        resourceMode,
        sharedColor,
        sharedDepth,
        warnOnFallback,
        colorScope,
    });
}

/**
 * 是否请求了「颜色 / 深度分离」的部分共享。
 *
 * @remarks
 * 首期不支持 → 计划器会给出 `PARTIAL_SHARE_UNSUPPORTED` 并回退全私有。
 * @param config 已解析的配置
 * @returns 请求了部分共享返回 `true`
 * @group 渲染管
 */
export function isPartialShareRequested(config: ResolvedMultiviewConfig): boolean {
    return !config.sharedColor || !config.sharedDepth;
}

/**
 * 序列化为纯数据配置（只含已知字段，可写入 JSON / 配置存储）。
 *
 * @remarks
 * 反向用 `resolveMultiviewConfig()` 还原（接受 `Partial<MultiviewConfig>`），
 * 因此 `resolveMultiviewConfig(serializeMultiviewConfig(cfg))` 与 `cfg` 等价。
 * @param config 已解析的配置
 * @returns 纯数据配置副本
 * @group 渲染管
 */
export function serializeMultiviewConfig(config: ResolvedMultiviewConfig): MultiviewConfig {
    return {
        resourceMode: config.resourceMode,
        sharedColor: config.sharedColor,
        sharedDepth: config.sharedDepth,
        warnOnFallback: config.warnOnFallback,
        colorScope: config.colorScope,
    };
}
