[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/hook/hook-stats](../README.md) / HookStatsSnapshot

# Interface: HookStatsSnapshot

Defined in: src/core/hook/hook-stats.ts:52

钩子注册表的统计快照；由 `Viewport.hookStats` / `Engine.frameHookStats` 返回。

## Properties

### enabled

> `readonly` **enabled**: `number`

Defined in: src/core/hook/hook-stats.ts:56

启用中的注册项数量。

***

### errors

> `readonly` **errors**: `number`

Defined in: src/core/hook/hook-stats.ts:60

全部注册项累计抛错次数。

***

### hooks

> `readonly` **hooks**: readonly [`HookStatEntry`](HookStatEntry.md)[]

Defined in: src/core/hook/hook-stats.ts:64

各注册项明细（按相位分桶顺序）。

***

### runs

> `readonly` **runs**: `number`

Defined in: src/core/hook/hook-stats.ts:58

全部注册项累计成功执行次数。

***

### skipped

> `readonly` **skipped**: `number`

Defined in: src/core/hook/hook-stats.ts:62

全部注册项累计跳过次数。

***

### total

> `readonly` **total**: `number`

Defined in: src/core/hook/hook-stats.ts:54

注册项总数（含未启用与待注销项）。
