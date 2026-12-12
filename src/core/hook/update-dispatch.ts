import type { AbstractSystem } from '../system/abstract-system';
import type { HookEntryView } from './hook-registry';

/**
 * 更新派发单元：一个系统或一个钩子。
 * @group 扩展点
 */
export interface UpdateDispatchUnit {
    /** 排序优先级；钩子取 `order`，系统取 `SYSTEM_PRIORITY`。 */
    readonly priority: number;
    /** 单元类型：`0` 为系统，`1` 为钩子。 */
    readonly kind: 0 | 1;
    /** 同类型同优先级下的注册序号。 */
    readonly seq: number;
    /** 系统单元；钩子单元为 `undefined`。 */
    readonly system?: AbstractSystem;
    /** 钩子单元；系统单元为 `undefined`。 */
    readonly hook?: HookEntryView;
}

/**
 * 把系统与 `UPDATE` 相位钩子合并为一个有序派发序列。
 *
 * @remarks
 * 排序规则：优先级升序 → 同优先级系统先于钩子 → 同类型按注册序号。
 * 没有 `update` 方法的系统会被跳过。
 * @param systems 视口系统列表
 * @param hooks `UPDATE` 相位钩子（按 `order` 排好序的只读视图）
 * @returns 有序派发序列；调用方按顺序执行系统或钩子
 */
export function buildUpdateDispatch(
    systems: ReadonlyArray<AbstractSystem>,
    hooks: ReadonlyArray<HookEntryView>
): UpdateDispatchUnit[] {
    const units: UpdateDispatchUnit[] = [];

    for (let i = 0; i < systems.length; i++) {
        const system = systems[i];
        if (!system.update) continue;
        units.push({ priority: system.priority, kind: 0, seq: i, system });
    }
    for (let i = 0; i < hooks.length; i++) {
        const hook = hooks[i];
        units.push({ priority: hook.order, kind: 1, seq: hook.seq, hook });
    }

    units.sort((a, b) => a.priority - b.priority || a.kind - b.kind || a.seq - b.seq);
    return units;
}
