import { HOOK_PHASE, HOOK_PHASES } from './hook-phase';
import type { HookContext } from './hook-context';
import type { HookStatEntry, HookStatsSnapshot } from './hook-stats';
import { HOOK_STATS_TYPE } from './hook-stats';
import { FrameDedupe } from '../../util/frame-dedupe';
import { Stats } from '../../util/stats';
import { UUIDGenerator } from '../../util/uuid';

/**
 * 钩子去重模式。
 *
 * - `none`：每次派发都执行（默认）；
 * - `hook`：同一注册项每帧最多执行一次，用于同一相位被重复派发的防御；
 * - `scene`：同一「引擎 + 场景 + 名称」每帧最多执行一次，用于同一场景被多个视口渲染时
 *   避免同名逻辑重复执行（例如物理步进）。名称是逻辑钩子的标识，跨视口注册同一逻辑钩子时
 *   请显式传入相同的 `name`。
 * @group 扩展点
 */
export type HookDedupeMode = 'none' | 'hook' | 'scene';

const DEDUPE_MODES: readonly HookDedupeMode[] = ['none', 'hook', 'scene'];

/**
 * 钩子注册选项。
 * @group 扩展点
 */
export interface HookOptions {
    /** 派发相位。 */
    phase: HOOK_PHASE;
    /**
     * 相位内执行顺序（升序）。
     *
     * 省略或传入非有限数时按 `0` 处理并告警；取值相同时按注册先后执行。
     */
    order?: number;
    /** 名称，用于日志、诊断与场景级去重；默认 `Hook`。 */
    name?: string;
    /** 初始启用状态，默认 `true`。 */
    enabled?: boolean;
    /** 去重模式，默认 `none`。 */
    dedupe?: HookDedupeMode;
    /**
     * 连续失败多少次后自动禁用，默认 `3`；`<= 0` 表示不自动禁用。
     * 通过句柄重新启用会把连续失败计数清零。
     */
    maxConsecutiveErrors?: number;
    /**
     * 慢钩子告警阈值（毫秒），默认 `0`（关闭）。
     * 超过阈值时告警一次，不会每帧刷屏。
     */
    slowThresholdMs?: number;
    /** 每次派发调用的回调。 */
    update: (context: HookContext) => void;
}

/**
 * 钩子定义：一次注册所需的完整声明，用于跨注册表重放。
 *
 * @remarks
 * 由 {@link HookRegistry.definitions} 导出，设备丢失重建时自动重放到新视口 / 新引擎。
 * 回调应通过 {@link HookContext} 访问引擎、视口与场景，不要捕获注册时的实例引用——
 * 设备恢复会重建这些实例。
 * @group 扩展点
 */
export interface HookDefinition {
    /** 派发相位。 */
    readonly phase: HOOK_PHASE;
    /** 相位内执行顺序。 */
    readonly order: number;
    /** 名称。 */
    readonly name: string;
    /** 启用状态。 */
    readonly enabled: boolean;
    /** 去重模式。 */
    readonly dedupe: HookDedupeMode;
    /** 连续失败自动禁用阈值；`<= 0` 表示不自动禁用。 */
    readonly maxConsecutiveErrors: number;
    /** 慢钩子告警阈值（毫秒）；`0` 表示关闭。 */
    readonly slowThresholdMs: number;
    /** 每次派发调用的回调。 */
    readonly update: (context: HookContext) => void;
}

/**
 * 钩子句柄：注册后返回，用于运行时开关与注销。
 * @group 扩展点
 */
export interface HookHandle {
    /** 唯一标识。 */
    readonly id: string;
    /** 名称。 */
    readonly name: string;
    /** 派发相位。 */
    readonly phase: HOOK_PHASE;
    /** 相位内执行顺序。 */
    readonly order: number;
    /** 启用状态；置为 `false` 后跳过派发，但保留注册。 */
    enabled: boolean;
    /** 注销钩子；重复调用无副作用。 */
    dispose(): void;
}

/**
 * 钩子注册项视图：在 {@link HookHandle} 基础上暴露注册序号、注销状态与回调。
 *
 * @remarks
 * 由 {@link HookRegistry.entries} 提供，供宿主把钩子与自有更新单元合并派发；
 * 打开、注销仍通过句柄完成，不要直接修改视图字段。
 * @group 扩展点
 */
export interface HookEntryView extends HookHandle {
    /** 注册序号；`order` 相同时的相对次序。 */
    readonly seq: number;
    /** 是否已注销；为 `true` 时不应再执行。 */
    readonly disposed: boolean;
    /** 回调。 */
    readonly callback: (context: HookContext) => void;
}

/** 空相位桶的共享只读数组。 */
const EMPTY_ENTRIES: readonly HookEntryView[] = [];

/** 注册项。对外只以 {@link HookHandle} / {@link HookEntryView} 暴露。 */
class HookEntry implements HookEntryView {
    public readonly id = UUIDGenerator.generate();
    public readonly name: string;
    public readonly phase: HOOK_PHASE;
    public readonly order: number;
    public readonly seq: number;
    public readonly callback: (context: HookContext) => void;
    public readonly dedupe: HookDedupeMode;
    public readonly maxConsecutiveErrors: number;
    public readonly slowThresholdMs: number;
    /** 每次执行耗时写入的统计键（`hook.<name>.ms`）。 */
    public readonly statsKey: string;

    /** 累计成功执行次数。 */
    public runs = 0;
    /** 累计抛错次数。 */
    public errors = 0;
    /** 累计跳过次数（未启用或去重）。 */
    public skipped = 0;
    /** 最近一次执行耗时（毫秒）。 */
    public lastMs = 0;
    /** 累计执行耗时（毫秒）。 */
    public totalMs = 0;
    /** 连续失败次数；成功一次即清零。 */
    public failures = 0;

    private _enabled: boolean;
    private _disposed = false;
    private _warnedSlow = false;

    constructor(
        private readonly _registry: HookRegistry,
        options: HookOptions,
        order: number,
        seq: number,
        maxConsecutiveErrors: number,
        slowThresholdMs: number
    ) {
        this.name = options.name || 'Hook';
        this.phase = options.phase;
        this.order = order;
        this.seq = seq;
        this.callback = options.update;
        this.dedupe = options.dedupe ?? 'none';
        this.maxConsecutiveErrors = maxConsecutiveErrors;
        this.slowThresholdMs = slowThresholdMs;
        this.statsKey = `hook.${this.name}.ms`;
        this._enabled = options.enabled ?? true;
    }

    /** 启用状态；重新启用会清零连续失败计数。 */
    public get enabled(): boolean {
        return this._enabled;
    }

    public set enabled(value: boolean) {
        if (this._enabled === value) return;
        this._enabled = value;
        if (value) this.failures = 0;
    }

    /** 是否已注销。 */
    public get disposed(): boolean {
        return this._disposed;
    }

    /** 是否已提示过慢钩子告警。 */
    public get warnedSlow(): boolean {
        return this._warnedSlow;
    }

    /** 标记慢钩子告警已提示。 */
    public markWarnedSlow(): void {
        this._warnedSlow = true;
    }

    /** 标记为已注销；实际移除由注册表在安全时机完成。 */
    public markDisposed(): void {
        this._disposed = true;
    }

    public dispose(): void {
        this._registry.remove(this);
    }
}

/**
 * 跨注册表的场景级去重状态：引擎 → 场景 → 逻辑钩子名称 → 帧号。
 *
 * @remarks
 * 同一 `Scene` 被多个 `Viewport` 渲染时，各视口持有独立的注册表；
 * 同名钩子的去重必须共享状态，因此放在模块级。引擎实例作为第一层键，
 * 设备丢失重建后可自动与旧帧号隔离。
 */
const sceneDedupeFrames = new WeakMap<object, WeakMap<object, Map<string, number>>>();

function sceneShouldRun(engine: object, scene: object, name: string, frameId: number): boolean {
    let scenes = sceneDedupeFrames.get(engine);
    if (!scenes) {
        scenes = new WeakMap<object, Map<string, number>>();
        sceneDedupeFrames.set(engine, scenes);
    }
    let names = scenes.get(scene);
    if (!names) {
        names = new Map<string, number>();
        scenes.set(scene, names);
    }
    if (names.get(name) === frameId) return false;
    names.set(name, frameId);
    return true;
}

/**
 * 视口级钩子注册表。
 *
 * @remarks
 * - 按相位分桶；桶内按 `order` 升序、`order` 相同按注册先后执行，保证顺序稳定；
 * - 派发期间新增的钩子延迟到本次派发结束后生效，避免遍历过程中修改集合；
 * - 派发期间注销的钩子立即跳过，并在派发结束时从桶中移除；
 * - 单个钩子抛错只记录日志，连续失败达到阈值后自动禁用，不影响其余钩子与整帧渲染；
 * - 支持按注册项或按「场景 + 名称」去重，避免同一逻辑在多视口下重复执行；
 * - 始终维护执行 / 抛错 / 跳过计数，可通过 {@link HookRegistry.snapshot} 读取。
 *
 * 应用层通过 `Engine.addHook` / `Viewport.addHook` 使用；注册表本身不依赖 GPU，可独立测试。
 * @group 扩展点
 */
export class HookRegistry {
    private readonly _buckets = new Map<HOOK_PHASE, HookEntry[]>();
    private _seq = 0;
    private _revision = 0;
    private _dispatching = false;
    private readonly _pendingAdditions: HookEntry[] = [];
    private readonly _pendingRemovals: HookEntry[] = [];
    /** `dedupe: 'hook'` 的按注册项去重状态 */
    private readonly _entryDedupe = new FrameDedupe();

    /**
     * 结构版本号：注册、注销与销毁时自增。
     *
     * 宿主可据此判断缓存的有序派发序列是否需要重建；`enabled` 等运行时状态变化不会改变该值。
     */
    public get revision(): number {
        return this._revision;
    }

    /**
     * 取得指定相位的注册项视图（按执行顺序的只读数组）。
     * @param phase 相位
     * @returns 该相位的注册项；没有时返回空数组
     */
    public entries(phase: HOOK_PHASE): ReadonlyArray<HookEntryView> {
        return this._buckets.get(phase) ?? EMPTY_ENTRIES;
    }

    /**
     * 注册钩子。
     * @param options 相位、相位内顺序、名称、启用状态、去重与失败策略、回调
     * @returns 钩子句柄
     * @throws 相位不在 {@link HOOK_PHASES} 内、去重模式非法，或 `update` 不是函数时抛出
     */
    public add(options: HookOptions): HookHandle {
        if (HOOK_PHASES.indexOf(options.phase) === -1) {
            throw new Error(`[HookRegistry] 不支持的钩子相位: ${String(options.phase)}`);
        }
        if (typeof options.update !== 'function') {
            throw new Error(`[HookRegistry] 钩子 ${options.name || 'Hook'} 缺少 update 回调`);
        }
        if (options.dedupe !== undefined && DEDUPE_MODES.indexOf(options.dedupe) === -1) {
            throw new Error(`[HookRegistry] 不支持的去重模式: ${String(options.dedupe)}`);
        }

        let order = options.order ?? 0;
        if (!Number.isFinite(order)) {
            console.warn(`[HookRegistry] 非法 order: ${String(options.order)}，按 0 处理`);
            order = 0;
        }

        let maxConsecutiveErrors = options.maxConsecutiveErrors ?? 3;
        if (!Number.isFinite(maxConsecutiveErrors) || maxConsecutiveErrors < 0) {
            console.warn(
                `[HookRegistry] 非法 maxConsecutiveErrors: ${String(options.maxConsecutiveErrors)}，按 3 处理`
            );
            maxConsecutiveErrors = 3;
        }

        let slowThresholdMs = options.slowThresholdMs ?? 0;
        if (!Number.isFinite(slowThresholdMs) || slowThresholdMs < 0) {
            console.warn(
                `[HookRegistry] 非法 slowThresholdMs: ${String(options.slowThresholdMs)}，按 0 处理`
            );
            slowThresholdMs = 0;
        }

        if (options.dedupe === 'scene' && !options.name) {
            console.warn(
                '[HookRegistry] dedupe = scene 依赖 name 区分逻辑钩子，未提供 name 时将与其它默认名称钩子共享去重状态'
            );
        }

        const entry = new HookEntry(
            this,
            options,
            order,
            this._seq++,
            maxConsecutiveErrors,
            slowThresholdMs
        );
        if (this._dispatching) {
            this._pendingAdditions.push(entry);
        } else {
            this._insert(entry);
        }
        return entry;
    }

    /**
     * 导出全部仍有效的注册项定义（按相位分桶顺序、桶内按执行顺序）。
     *
     * @remarks
     * 已注销的注册项不会导出；`enabled` 状态与各项策略原样保留。
     * 导出结果可直接传给 `add` 重放到另一个注册表。
     * @returns 钩子定义列表
     */
    public definitions(): HookDefinition[] {
        const result: HookDefinition[] = [];
        const collect = (entry: HookEntry): void => {
            if (entry.disposed) return;
            result.push({
                phase: entry.phase,
                order: entry.order,
                name: entry.name,
                enabled: entry.enabled,
                dedupe: entry.dedupe,
                maxConsecutiveErrors: entry.maxConsecutiveErrors,
                slowThresholdMs: entry.slowThresholdMs,
                update: entry.callback,
            });
        };
        for (const bucket of this._buckets.values()) {
            for (const entry of bucket) collect(entry);
        }
        for (const entry of this._pendingAdditions) collect(entry);
        return result;
    }

    /**
     * 注销钩子。
     *
     * 重复注销同一句柄、或注销已销毁注册表中的句柄都不会产生副作用。
     * @param handle 钩子句柄
     */
    public remove(handle: HookHandle): void {
        const entry = handle as HookEntry;
        if (!(entry instanceof HookEntry) || entry.disposed) return;

        entry.markDisposed();
        this._entryDedupe.forget(entry);
        if (this._dispatching) {
            this._pendingRemovals.push(entry);
            return;
        }
        this._detach(entry);
    }

    /**
     * 派发指定相位的全部钩子。
     *
     * 相位内没有钩子时不会调用 `createContext`，因此不会产生上下文分配。
     * @param phase 相位
     * @param createContext 上下文工厂；同一次派发只调用一次
     */
    public dispatch(phase: HOOK_PHASE, createContext: () => HookContext): void {
        const bucket = this._buckets.get(phase);
        if (!bucket || bucket.length === 0) return;

        const context = createContext();
        this._dispatching = true;
        try {
            for (let i = 0; i < bucket.length; i++) {
                this._invoke(bucket[i], context);
            }
        } finally {
            this._dispatching = false;
            this._flushPending();
        }
    }

    /**
     * 执行单个注册项。
     *
     * @remarks
     * 与 {@link HookRegistry.dispatch} 使用同一套语义：跳过已注销与未启用的项，
     * 回调抛错只记录日志。供宿主在自己的有序派发序列中调用。
     * @param entry 注册项视图
     * @param context 执行上下文
     */
    public invoke(entry: HookEntryView, context: HookContext): void {
        this._invoke(entry as HookEntry, context);
    }

    /**
     * 读取注册表运行统计快照。
     *
     * @remarks
     * 计数始终维护；`lastMs` / `totalMs` 仅在 `Stats` 开启或该钩子设置了慢钩子阈值时更新。
     * @returns 注册项总数、启用数、累计执行 / 抛错 / 跳过次数与逐项明细
     */
    public snapshot(): HookStatsSnapshot {
        const hooks: HookStatEntry[] = [];
        let enabled = 0;
        let runs = 0;
        let errors = 0;
        let skipped = 0;

        const collect = (entry: HookEntry): void => {
            hooks.push({
                id: entry.id,
                name: entry.name,
                phase: entry.phase,
                order: entry.order,
                enabled: entry.enabled,
                disposed: entry.disposed,
                runs: entry.runs,
                errors: entry.errors,
                skipped: entry.skipped,
                lastMs: entry.lastMs,
                totalMs: entry.totalMs,
            });
            if (entry.enabled && !entry.disposed) enabled++;
            runs += entry.runs;
            errors += entry.errors;
            skipped += entry.skipped;
        };

        for (const bucket of this._buckets.values()) {
            for (const entry of bucket) collect(entry);
        }
        for (const entry of this._pendingAdditions) collect(entry);

        return { total: hooks.length, enabled, runs, errors, skipped, hooks };
    }

    /** 注销全部钩子并清空注册表。 */
    public destroy(): void {
        for (const bucket of this._buckets.values()) {
            for (const entry of bucket) entry.markDisposed();
            bucket.length = 0;
        }
        for (const entry of this._pendingAdditions) entry.markDisposed();
        this._buckets.clear();
        this._pendingAdditions.length = 0;
        this._pendingRemovals.length = 0;
        this._dispatching = false;
        this._entryDedupe.clear();
        this._revision++;
    }

    /** 统一执行入口：启用 / 去重判定、耗时统计与异常隔离。 */
    private _invoke(entry: HookEntry, context: HookContext): void {
        if (entry.disposed) return;
        if (!entry.enabled || !this._shouldRun(entry, context)) {
            entry.skipped++;
            Stats.frameAccumulate(HOOK_STATS_TYPE.SKIPPED);
            return;
        }

        const timed = Stats.enabled || entry.slowThresholdMs > 0;
        const startedAt = timed ? performance.now() : 0;
        try {
            entry.callback(context);
            entry.failures = 0;
            entry.runs++;
            Stats.frameAccumulate(HOOK_STATS_TYPE.COUNT);
        } catch (error) {
            this._handleError(entry, error);
        } finally {
            if (timed) {
                const elapsed = performance.now() - startedAt;
                entry.lastMs = elapsed;
                entry.totalMs += elapsed;
                Stats.frameAccumulate(entry.statsKey, elapsed);
                if (entry.slowThresholdMs > 0
                    && elapsed >= entry.slowThresholdMs
                    && !entry.warnedSlow) {
                    entry.markWarnedSlow();
                    console.warn(
                        `[HookRegistry] 钩子 ${entry.name}（相位 ${entry.phase}）耗时 `
                        + `${elapsed.toFixed(2)}ms，超过阈值 ${entry.slowThresholdMs}ms`
                    );
                }
            }
        }
    }

    /** 去重判定；引擎级相位没有场景时退化为按注册项去重。 */
    private _shouldRun(entry: HookEntry, context: HookContext): boolean {
        if (entry.dedupe === 'none') return true;
        if (entry.dedupe === 'hook') {
            return this._entryDedupe.shouldRun(entry, context.frameId);
        }
        const scene = context.scene;
        if (!scene) {
            return this._entryDedupe.shouldRun(entry, context.frameId);
        }
        return sceneShouldRun(context.engine, scene, entry.name, context.frameId);
    }

    /** 记录失败；连续失败达到阈值后自动禁用。 */
    private _handleError(entry: HookEntry, error: unknown): void {
        entry.errors++;
        entry.failures++;
        Stats.frameAccumulate(HOOK_STATS_TYPE.ERRORS);
        console.error(
            `[HookRegistry] 钩子 ${entry.name}（相位 ${entry.phase}）执行失败`,
            error
        );
        if (entry.maxConsecutiveErrors > 0 && entry.failures >= entry.maxConsecutiveErrors) {
            const failures = entry.failures;
            entry.enabled = false;
            console.error(
                `[HookRegistry] 钩子 ${entry.name} 连续失败 ${failures} 次，已自动禁用`
            );
        }
    }

    /** 按 `order` 升序、`order` 相同按注册先后插入。 */
    private _insert(entry: HookEntry): void {
        let bucket = this._buckets.get(entry.phase);
        if (!bucket) {
            bucket = [];
            this._buckets.set(entry.phase, bucket);
        }

        let index = bucket.length;
        while (index > 0) {
            const previous = bucket[index - 1];
            if (previous.order < entry.order) break;
            if (previous.order === entry.order && previous.seq < entry.seq) break;
            index--;
        }
        bucket.splice(index, 0, entry);
        this._revision++;
    }

    private _detach(entry: HookEntry): void {
        const bucket = this._buckets.get(entry.phase);
        if (!bucket) return;
        const index = bucket.indexOf(entry);
        if (index === -1) return;
        bucket.splice(index, 1);
        this._revision++;
    }

    private _flushPending(): void {
        if (this._pendingRemovals.length > 0) {
            for (const entry of this._pendingRemovals) this._detach(entry);
            this._pendingRemovals.length = 0;
        }
        if (this._pendingAdditions.length > 0) {
            for (const entry of this._pendingAdditions) {
                if (!entry.disposed) this._insert(entry);
            }
            this._pendingAdditions.length = 0;
        }
    }
}
