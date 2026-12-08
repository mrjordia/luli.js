[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / FullscreenDrawCommand

# Interface: FullscreenDrawCommand

Defined in: [src/core/render/render-command.ts:121](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L121)

与 `BlitCommand`（POST_BLIT）的关键差异：**不接管 pass 生命周期**。
`POST_BLIT` 会 `currentPass.end()` 后自开一个无深度的 pass，若插在
ClearPass 与 GeometryPass 之间，会让后续几何的 DRAW 落在 pass 之外；
本命令只在既有 pass 里 setPipeline / setBindGroup / draw(3)。

## Properties

### bindGroup

> **bindGroup**: `GPUBindGroup`

Defined in: [src/core/render/render-command.ts:125](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L125)

***

### bindGroupIndex?

> `optional` **bindGroupIndex?**: `number`

Defined in: [src/core/render/render-command.ts:127](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L127)

默认 0

***

### dynamicOffsets?

> `optional` **dynamicOffsets?**: `number`[]

Defined in: [src/core/render/render-command.ts:128](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L128)

***

### passPriority

> **passPriority**: [`PASS_PRIORITY`](../../../../constant/enumerations/PASS_PRIORITY.md)

Defined in: [src/core/render/render-command.ts:123](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L123)

***

### pipeline

> **pipeline**: `GPURenderPipeline`

Defined in: [src/core/render/render-command.ts:124](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L124)

***

### type

> **type**: [`FULLSCREEN_DRAW`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#fullscreen_draw)

Defined in: [src/core/render/render-command.ts:122](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L122)

***

### viewportH?

> `optional` **viewportH?**: `number`

Defined in: [src/core/render/render-command.ts:133](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L133)

***

### viewportW?

> `optional` **viewportW?**: `number`

Defined in: [src/core/render/render-command.ts:132](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L132)

***

### viewportX?

> `optional` **viewportX?**: `number`

Defined in: [src/core/render/render-command.ts:130](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L130)

目标矩形；省略 = 整个附件（由当前 pass 的 viewport 决定）

***

### viewportY?

> `optional` **viewportY?**: `number`

Defined in: [src/core/render/render-command.ts:131](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L131)
