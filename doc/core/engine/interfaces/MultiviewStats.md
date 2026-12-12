[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/engine](../README.md) / MultiviewStats

# Interface: MultiviewStats

Defined in: [src/core/engine.ts:133](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L133)

多视口诊断统计。

汇总「组状态 + 计划结果 + 计划器缓存 + 显存估算」，
用于调试面板、日志与性能基线。

## Properties

### colorBytes

> **colorBytes**: `number`

Defined in: [src/core/engine.ts:153](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L153)

颜色附件显存估算（字节，含 MSAA）。

***

### colorScope

> **colorScope**: [`COLOR_SCOPE`](../../render/multiview-plan/enumerations/COLOR_SCOPE.md)

Defined in: [src/core/engine.ts:141](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L141)

实际生效的颜色作用域。

***

### depthBytes

> **depthBytes**: `number`

Defined in: [src/core/engine.ts:155](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L155)

深度附件显存估算（字节，含 MSAA）。

***

### fallbackReason

> **fallbackReason**: [`SHARE_FALLBACK_REASON`](../../render/multiview-plan/enumerations/SHARE_FALLBACK_REASON.md)

Defined in: [src/core/engine.ts:139](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L139)

未共享的原因；已共享为 `none`。

***

### groupId

> **groupId**: `string`

Defined in: [src/core/engine.ts:135](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L135)

Canvas 组 id（`sharedGroupId`）。

***

### participantCount

> **participantCount**: `number`

Defined in: [src/core/engine.ts:145](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L145)

共享参与者数量。

***

### plannerCacheHits

> **plannerCacheHits**: `number`

Defined in: [src/core/engine.ts:161](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L161)

计划器累计命中缓存（跳过重算）的帧数。

***

### plannerRuns

> **plannerRuns**: `number`

Defined in: [src/core/engine.ts:159](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L159)

计划器累计执行次数。

***

### presentAfterViewportId

> **presentAfterViewportId**: `string` \| `null`

Defined in: [src/core/engine.ts:149](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L149)

组级输出的执行时机。

***

### presentedThisFrame

> **presentedThisFrame**: `boolean`

Defined in: [src/core/engine.ts:163](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L163)

本帧是否执行了组级输出。

***

### presentOwnerId

> **presentOwnerId**: `string` \| `null`

Defined in: [src/core/engine.ts:147](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L147)

提供输出参数的视口。

***

### requestedColorScope

> **requestedColorScope**: [`COLOR_SCOPE`](../../render/multiview-plan/enumerations/COLOR_SCOPE.md)

Defined in: [src/core/engine.ts:143](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L143)

请求的颜色作用域。

***

### revision

> **revision**: `number`

Defined in: [src/core/engine.ts:151](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L151)

共享目标创建/重建次数。

***

### shared

> **shared**: `boolean`

Defined in: [src/core/engine.ts:137](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L137)

当前是否持有共享场景目标。

***

### totalBytes

> **totalBytes**: `number`

Defined in: [src/core/engine.ts:157](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L157)

合计显存估算（字节）。
