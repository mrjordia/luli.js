[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / BlitCommand

# Interface: BlitCommand

Defined in: [src/core/render/render-command.ts:79](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L79)

Blit 命令（后处理 / 屏幕拷贝）：把源纹理绘制到目标视图。

## Properties

### bindGroup

> **bindGroup**: `GPUBindGroup`

Defined in: [src/core/render/render-command.ts:85](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L85)

***

### clearValue?

> `optional` **clearValue?**: `GPUColor`

Defined in: [src/core/render/render-command.ts:94](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L94)

***

### dstView

> **dstView**: `GPUTextureView`

Defined in: [src/core/render/render-command.ts:83](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L83)

***

### dynamicOffsets?

> `optional` **dynamicOffsets?**: `number`[]

Defined in: [src/core/render/render-command.ts:102](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L102)

动态偏移（`hasDynamicOffset` 的绑定）。

用于 `UniformArena` 的每 Pass 槽位：同一 bind group layout + 同一 buffer

***

### loadOp?

> `optional` **loadOp?**: `GPULoadOp`

Defined in: [src/core/render/render-command.ts:93](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L93)

默认 clear；多视口 Present 时后续视口使用 load

***

### passPriority

> **passPriority**: [`PASS_PRIORITY`](../../../../constant/enumerations/PASS_PRIORITY.md)

Defined in: [src/core/render/render-command.ts:81](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L81)

***

### pipeline

> **pipeline**: `GPURenderPipeline`

Defined in: [src/core/render/render-command.ts:84](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L84)

***

### srcView

> **srcView**: `GPUTextureView`

Defined in: [src/core/render/render-command.ts:82](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L82)

***

### timestampWrites?

> `optional` **timestampWrites?**: `GPURenderPassTimestampWrites`

Defined in: [src/core/render/render-command.ts:96](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L96)

Pass 级 GPU 计时（`timestamp-query`）；省略则不写时间戳

***

### type

> **type**: [`POST_BLIT`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#post_blit) \| [`COPY_SCREEN`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#copy_screen)

Defined in: [src/core/render/render-command.ts:80](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L80)

***

### viewport

> **viewport**: [`Viewport`](../../../viewport/classes/Viewport.md)

Defined in: [src/core/render/render-command.ts:86](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L86)

***

### viewportH?

> `optional` **viewportH?**: `number`

Defined in: [src/core/render/render-command.ts:91](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L91)

***

### viewportW?

> `optional` **viewportW?**: `number`

Defined in: [src/core/render/render-command.ts:90](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L90)

***

### viewportX?

> `optional` **viewportX?**: `number`

Defined in: [src/core/render/render-command.ts:88](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L88)

目标矩形；省略时覆盖整个附件（后处理内部 RT 使用）

***

### viewportY?

> `optional` **viewportY?**: `number`

Defined in: [src/core/render/render-command.ts:89](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L89)
