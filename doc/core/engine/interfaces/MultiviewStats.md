[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/engine](../README.md) / MultiviewStats

# Interface: MultiviewStats

Defined in: [src/core/engine.ts:128](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L128)

多视口诊断统计。

汇总「组状态 + 计划结果 + 计划器缓存 + 显存估算」，
用于调试面板、日志与性能基线。

## Properties

### colorBytes

> **colorBytes**: `number`

Defined in: [src/core/engine.ts:148](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L148)

颜色附件显存估算（字节，含 MSAA）。

***

### colorScope

> **colorScope**: [`COLOR_SCOPE`](../../render/multiview-plan/enumerations/COLOR_SCOPE.md)

Defined in: [src/core/engine.ts:136](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L136)

实际生效的颜色作用域。

***

### depthBytes

> **depthBytes**: `number`

Defined in: [src/core/engine.ts:150](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L150)

深度附件显存估算（字节，含 MSAA）。

***

### fallbackReason

> **fallbackReason**: [`SHARE_FALLBACK_REASON`](../../render/multiview-plan/enumerations/SHARE_FALLBACK_REASON.md)

Defined in: [src/core/engine.ts:134](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L134)

未共享的原因；已共享为 `none`。

***

### groupId

> **groupId**: `string`

Defined in: [src/core/engine.ts:130](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L130)

Canvas 组 id（`sharedGroupId`）。

***

### participantCount

> **participantCount**: `number`

Defined in: [src/core/engine.ts:140](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L140)

共享参与者数量。

***

### plannerCacheHits

> **plannerCacheHits**: `number`

Defined in: [src/core/engine.ts:156](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L156)

计划器累计命中缓存（跳过重算）的帧数。

***

### plannerRuns

> **plannerRuns**: `number`

Defined in: [src/core/engine.ts:154](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L154)

计划器累计执行次数。

***

### presentAfterViewportId

> **presentAfterViewportId**: `string` \| `null`

Defined in: [src/core/engine.ts:144](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L144)

组级输出的执行时机。

***

### presentedThisFrame

> **presentedThisFrame**: `boolean`

Defined in: [src/core/engine.ts:158](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L158)

本帧是否执行了组级输出。

***

### presentOwnerId

> **presentOwnerId**: `string` \| `null`

Defined in: [src/core/engine.ts:142](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L142)

提供输出参数的视口。

***

### requestedColorScope

> **requestedColorScope**: [`COLOR_SCOPE`](../../render/multiview-plan/enumerations/COLOR_SCOPE.md)

Defined in: [src/core/engine.ts:138](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L138)

请求的颜色作用域。

***

### revision

> **revision**: `number`

Defined in: [src/core/engine.ts:146](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L146)

共享目标创建/重建次数。

***

### shared

> **shared**: `boolean`

Defined in: [src/core/engine.ts:132](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L132)

当前是否持有共享场景目标。

***

### totalBytes

> **totalBytes**: `number`

Defined in: [src/core/engine.ts:152](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L152)

合计显存估算（字节）。
