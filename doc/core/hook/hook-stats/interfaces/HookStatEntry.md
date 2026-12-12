[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/hook/hook-stats](../README.md) / HookStatEntry

# Interface: HookStatEntry

Defined in: src/core/hook/hook-stats.ts:23

单个钩子的运行统计。

## Remarks

计数始终维护，不依赖 `Stats.active`；仅执行耗时在统计开启或设置了慢钩子阈值时测量。

## Properties

### disposed

> `readonly` **disposed**: `boolean`

Defined in: src/core/hook/hook-stats.ts:35

是否已注销。

***

### enabled

> `readonly` **enabled**: `boolean`

Defined in: src/core/hook/hook-stats.ts:33

是否启用。

***

### errors

> `readonly` **errors**: `number`

Defined in: src/core/hook/hook-stats.ts:39

累计抛错次数。

***

### id

> `readonly` **id**: `string`

Defined in: src/core/hook/hook-stats.ts:25

唯一标识。

***

### lastMs

> `readonly` **lastMs**: `number`

Defined in: src/core/hook/hook-stats.ts:43

最近一次执行耗时（毫秒）。

***

### name

> `readonly` **name**: `string`

Defined in: src/core/hook/hook-stats.ts:27

名称。

***

### order

> `readonly` **order**: `number`

Defined in: src/core/hook/hook-stats.ts:31

相位内执行顺序。

***

### phase

> `readonly` **phase**: [`HOOK_PHASE`](../../hook-phase/enumerations/HOOK_PHASE.md)

Defined in: src/core/hook/hook-stats.ts:29

派发相位。

***

### runs

> `readonly` **runs**: `number`

Defined in: src/core/hook/hook-stats.ts:37

累计成功执行次数。

***

### skipped

> `readonly` **skipped**: `number`

Defined in: src/core/hook/hook-stats.ts:41

累计跳过次数（未启用或本帧已被去重）。

***

### totalMs

> `readonly` **totalMs**: `number`

Defined in: src/core/hook/hook-stats.ts:45

累计执行耗时（毫秒）。
