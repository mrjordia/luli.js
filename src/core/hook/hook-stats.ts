import type { HOOK_PHASE } from './hook-phase';

/**
 * 钩子统计键；写入 `Stats` 的帧计数。
 * @group 扩展点
 */
export enum HOOK_STATS_TYPE {
    /** 每帧实际执行的钩子次数。 */
    COUNT = 'hook.count',
    /** 每帧被跳过的钩子次数（未启用或本帧已被去重）。 */
    SKIPPED = 'hook.skipped',
    /** 每帧钩子抛错次数。 */
    ERRORS = 'hook.errors',
}

/**
 * 单个钩子的运行统计。
 *
 * @remarks
 * 计数始终维护，不依赖 `Stats.active`；仅执行耗时在统计开启或设置了慢钩子阈值时测量。
 * @group 扩展点
 */
export interface HookStatEntry {
    /** 唯一标识。 */
    readonly id: string;
    /** 名称。 */
    readonly name: string;
    /** 派发相位。 */
    readonly phase: HOOK_PHASE;
    /** 相位内执行顺序。 */
    readonly order: number;
    /** 是否启用。 */
    readonly enabled: boolean;
    /** 是否已注销。 */
    readonly disposed: boolean;
    /** 累计成功执行次数。 */
    readonly runs: number;
    /** 累计抛错次数。 */
    readonly errors: number;
    /** 累计跳过次数（未启用或本帧已被去重）。 */
    readonly skipped: number;
    /** 最近一次执行耗时（毫秒）。 */
    readonly lastMs: number;
    /** 累计执行耗时（毫秒）。 */
    readonly totalMs: number;
}

/**
 * 钩子注册表的统计快照；由 `Viewport.hookStats` / `Engine.frameHookStats` 返回。
 * @group 扩展点
 */
export interface HookStatsSnapshot {
    /** 注册项总数（含未启用与待注销项）。 */
    readonly total: number;
    /** 启用中的注册项数量。 */
    readonly enabled: number;
    /** 全部注册项累计成功执行次数。 */
    readonly runs: number;
    /** 全部注册项累计抛错次数。 */
    readonly errors: number;
    /** 全部注册项累计跳过次数。 */
    readonly skipped: number;
    /** 各注册项明细（按相位分桶顺序）。 */
    readonly hooks: ReadonlyArray<HookStatEntry>;
}
