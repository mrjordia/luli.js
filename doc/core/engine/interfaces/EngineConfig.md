[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/engine](../README.md) / EngineConfig

# Interface: EngineConfig

Defined in: [src/core/engine.ts:78](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L78)

引擎配置。

## Properties

### colorManagement?

> `optional` **colorManagement?**: `Partial`\<[`ColorManagementConfig`](../../../color/color-management/interfaces/ColorManagementConfig.md)\>

Defined in: [src/core/engine.ts:90](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L90)

颜色管理 / HDR / 色调映射配置。
默认 `AUTO`：支持 HDR 时使用内部 rgba16float 场景目标 + OutputPass，否则回退 LDR_SRGB。

***

### limits?

> `optional` **limits?**: [`EngineLimits`](EngineLimits.md)

Defined in: [src/core/engine.ts:85](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L85)

***

### multiview?

> `optional` **multiview?**: `Partial`\<[`MultiviewConfig`](../../render/multiview-config/interfaces/MultiviewConfig.md)\>

Defined in: [src/core/engine.ts:100](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L100)

多视口资源策略（组级）。

- `resourceMode: 'auto'`（默认）：按条件自动推导共享 / 私有；
- `'shared'`：请求共享，条件不满足时回退私有并记录原因；
- `'private'`：强制每视口独立目标；
- `sharedColor` / `sharedDepth`：首期仅支持同时为 `true`，
  否则回退全私有并记录 `partial-share-unsupported`。

***

### renderer

> **renderer**: [`RendererConfig`](../../renderer/interfaces/RendererConfig.md)

Defined in: [src/core/engine.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L82)

渲染器配置（canvas 等）。

***

### requiredFeatures?

> `optional` **requiredFeatures?**: `GPUFeatureName`[]

Defined in: [src/core/engine.ts:106](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L106)

需要申请的 WebGPU 特性（如 `'timestamp-query'`）。
省略时不申请任何特性；适配器不支持时 `requestDevice` 会拒绝，
由 `Engine.Create` 的调用方处理。

***

### requiredLimits?

> `optional` **requiredLimits?**: `Record`\<`string`, `number`\>

Defined in: [src/core/engine.ts:111](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L111)

需要申请的设备限额（键名见 `GPUDevice.limits`）。
省略时使用规范默认值；首期迭代求解的规模在默认限额内，

***

### texturePoolSizeInMB?

> `optional` **texturePoolSizeInMB?**: `number`

Defined in: [src/core/engine.ts:84](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L84)

纹理池预算（MB）；等价于 limits.texturePoolSizeInMB，保留以兼容旧调用

***

### UUIDMode?

> `optional` **UUIDMode?**: [`UUID_MODE`](../../../constant/enumerations/UUID_MODE.md)

Defined in: [src/core/engine.ts:80](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L80)

唯一 ID 生成模式，默认 `PERFORMANCE`
