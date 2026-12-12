[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/hook/hook-stats](../README.md) / HOOK\_STATS\_TYPE

# Enumeration: HOOK\_STATS\_TYPE

Defined in: src/core/hook/hook-stats.ts:7

钩子统计键；写入 `Stats` 的帧计数。

## Enumeration Members

### COUNT

> **COUNT**: `"hook.count"`

Defined in: src/core/hook/hook-stats.ts:9

每帧实际执行的钩子次数。

***

### ERRORS

> **ERRORS**: `"hook.errors"`

Defined in: src/core/hook/hook-stats.ts:13

每帧钩子抛错次数。

***

### SKIPPED

> **SKIPPED**: `"hook.skipped"`

Defined in: src/core/hook/hook-stats.ts:11

每帧被跳过的钩子次数（未启用或本帧已被去重）。
