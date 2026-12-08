[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / ShadowDrawCommand

# Interface: ShadowDrawCommand

Defined in: [src/core/render/render-command.ts:200](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L200)

阴影绘制命令（阴影 Pass 使用，绑定阴影管线与骨骼调色板）。

## Properties

### bindGroup

> **bindGroup**: `GPUBindGroup`

Defined in: [src/core/render/render-command.ts:203](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L203)

***

### dynamicOffset

> **dynamicOffset**: `number`

Defined in: [src/core/render/render-command.ts:204](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L204)

***

### indexBuffer

> **indexBuffer**: `GPUBuffer`

Defined in: [src/core/render/render-command.ts:206](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L206)

***

### indexCount

> **indexCount**: `number`

Defined in: [src/core/render/render-command.ts:208](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L208)

***

### indexFormat

> **indexFormat**: `GPUIndexFormat`

Defined in: [src/core/render/render-command.ts:207](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L207)

***

### instanceCount?

> `optional` **instanceCount?**: `number`

Defined in: [src/core/render/render-command.ts:212](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L212)

实例数量；未设置时按 1 处理

***

### pipeline

> **pipeline**: `GPURenderPipeline`

Defined in: [src/core/render/render-command.ts:202](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L202)

***

### skeletonBindGroup?

> `optional` **skeletonBindGroup?**: `GPUBindGroup`

Defined in: [src/core/render/render-command.ts:209](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L209)

***

### type

> **type**: [`SHADOW_DRAW`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#shadow_draw)

Defined in: [src/core/render/render-command.ts:201](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L201)

***

### vertexBuffer

> **vertexBuffer**: `GPUBuffer`

Defined in: [src/core/render/render-command.ts:205](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L205)

***

### vertexBuffers?

> `optional` **vertexBuffers?**: `GPUBuffer`[]

Defined in: [src/core/render/render-command.ts:210](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L210)
