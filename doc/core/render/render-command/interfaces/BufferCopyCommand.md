[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / BufferCopyCommand

# Interface: BufferCopyCommand

Defined in: [src/core/render/render-command.ts:245](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L245)

缓冲拷贝命令（回读暂存）。
与 compute 一同先于渲染编码，保证读到本帧计算结果。

## Properties

### destination

> **destination**: `GPUBuffer`

Defined in: [src/core/render/render-command.ts:249](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L249)

***

### destinationOffset

> **destinationOffset**: `number`

Defined in: [src/core/render/render-command.ts:251](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L251)

***

### label?

> `optional` **label?**: `string`

Defined in: [src/core/render/render-command.ts:253](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L253)

***

### passPriority

> **passPriority**: [`PASS_PRIORITY`](../../../../constant/enumerations/PASS_PRIORITY.md)

Defined in: [src/core/render/render-command.ts:247](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L247)

***

### size

> **size**: `number`

Defined in: [src/core/render/render-command.ts:252](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L252)

***

### source

> **source**: `GPUBuffer`

Defined in: [src/core/render/render-command.ts:248](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L248)

***

### sourceOffset

> **sourceOffset**: `number`

Defined in: [src/core/render/render-command.ts:250](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L250)

***

### type

> **type**: [`BUFFER_COPY`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#buffer_copy)

Defined in: [src/core/render/render-command.ts:246](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L246)

***

### viewport

> **viewport**: [`Viewport`](../../../viewport/classes/Viewport.md)

Defined in: [src/core/render/render-command.ts:254](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L254)
