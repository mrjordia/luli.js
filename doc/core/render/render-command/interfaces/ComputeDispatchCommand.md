[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / ComputeDispatchCommand

# Interface: ComputeDispatchCommand

Defined in: [src/core/render/render-command.ts:219](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L219)

GPU 计算分发命令。
该命令不进入 RenderPass，而是在 `submit()` 中先于所有渲染命令编码到 ComputePass。

## Properties

### bindGroup?

> `optional` **bindGroup?**: `GPUBindGroup`

Defined in: [src/core/render/render-command.ts:224](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L224)

单绑定组快捷方式（`@group(0)`），与 `bindGroups` 可并存

***

### bindGroupIndex?

> `optional` **bindGroupIndex?**: `number`

Defined in: [src/core/render/render-command.ts:225](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L225)

***

### bindGroups?

> `optional` **bindGroups?**: readonly `object`[]

Defined in: [src/core/render/render-command.ts:229](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L229)

多绑定组（按 `group` 升序编码）

***

### dynamicOffsets?

> `optional` **dynamicOffsets?**: readonly `number`[]

Defined in: [src/core/render/render-command.ts:227](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L227)

动态偏移（与 `bindGroup` 配合）

***

### indirect?

> `optional` **indirect?**: `object`

Defined in: [src/core/render/render-command.ts:235](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L235)

间接 dispatch 参数（`dispatchWorkgroupsIndirect`）

#### buffer

> **buffer**: `GPUBuffer`

#### offset?

> `optional` **offset?**: `number`

***

### label?

> `optional` **label?**: `string`

Defined in: [src/core/render/render-command.ts:237](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L237)

调试标签（`pushDebugGroup` 预留）

***

### passPriority

> **passPriority**: [`PASS_PRIORITY`](../../../../constant/enumerations/PASS_PRIORITY.md)

Defined in: [src/core/render/render-command.ts:221](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L221)

***

### pipeline

> **pipeline**: `GPUComputePipeline`

Defined in: [src/core/render/render-command.ts:222](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L222)

***

### type

> **type**: [`COMPUTE_DISPATCH`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#compute_dispatch)

Defined in: [src/core/render/render-command.ts:220](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L220)

***

### viewport

> **viewport**: [`Viewport`](../../../viewport/classes/Viewport.md)

Defined in: [src/core/render/render-command.ts:238](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L238)

***

### workgroupCountX?

> `optional` **workgroupCountX?**: `number`

Defined in: [src/core/render/render-command.ts:231](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L231)

固定 dispatch 规模（与 `indirect` 二选一）

***

### workgroupCountY?

> `optional` **workgroupCountY?**: `number`

Defined in: [src/core/render/render-command.ts:232](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L232)

***

### workgroupCountZ?

> `optional` **workgroupCountZ?**: `number`

Defined in: [src/core/render/render-command.ts:233](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L233)
