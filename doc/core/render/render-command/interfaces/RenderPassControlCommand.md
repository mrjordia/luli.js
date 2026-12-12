[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / RenderPassControlCommand

# Interface: RenderPassControlCommand

Defined in: [src/core/render/render-command.ts:67](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L67)

RenderPass 控制命令（开始 / 结束 / 深度清屏）。

## Properties

### desc

> **desc**: [`RenderPassDesc`](RenderPassDesc.md)

Defined in: [src/core/render/render-command.ts:70](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L70)

***

### isOfflinePass?

> `optional` **isOfflinePass?**: `boolean`

Defined in: [src/core/render/render-command.ts:72](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L72)

***

### passPriority

> **passPriority**: [`PASS_PRIORITY`](../../../../constant/enumerations/PASS_PRIORITY.md)

Defined in: [src/core/render/render-command.ts:69](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L69)

***

### type

> **type**: [`BEGIN_RENDER_PASS`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#begin_render_pass) \| [`END_RENDER_PASS`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#end_render_pass) \| [`CLEAR_DEPTH`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#clear_depth)

Defined in: [src/core/render/render-command.ts:68](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L68)

***

### viewport

> **viewport**: [`Viewport`](../../../viewport/classes/Viewport.md)

Defined in: [src/core/render/render-command.ts:71](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L71)
