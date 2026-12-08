[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / RenderFrameStats

# Class: RenderFrameStats

Defined in: [src/core/render/render-command.ts:266](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L266)

单帧渲染统计（draw call / 三角形数 / Pass 数 / 管线与 RT 切换 / 计算与拷贝次数）。

## Constructors

### Constructor

> **new RenderFrameStats**(): `RenderFrameStats`

#### Returns

`RenderFrameStats`

## Properties

### bufferCopy

> **bufferCopy**: `number` = `0`

Defined in: [src/core/render/render-command.ts:276](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L276)

每帧缓冲拷贝次数（回读暂存等）

***

### computeDispatch

> **computeDispatch**: `number` = `0`

Defined in: [src/core/render/render-command.ts:274](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L274)

每帧 ComputePass 中的 dispatch 次数

***

### drawCall

> **drawCall**: `number` = `0`

Defined in: [src/core/render/render-command.ts:267](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L267)

***

### indexedDrawCall

> **indexedDrawCall**: `number` = `0`

Defined in: [src/core/render/render-command.ts:268](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L268)

***

### passCount

> **passCount**: `number` = `0`

Defined in: [src/core/render/render-command.ts:270](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L270)

***

### pipelineSwitch

> **pipelineSwitch**: `number` = `0`

Defined in: [src/core/render/render-command.ts:271](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L271)

***

### rtSwitch

> **rtSwitch**: `number` = `0`

Defined in: [src/core/render/render-command.ts:272](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L272)

***

### totalTriangles

> **totalTriangles**: `number` = `0`

Defined in: [src/core/render/render-command.ts:269](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L269)

## Methods

### reset()

> **reset**(): `void`

Defined in: [src/core/render/render-command.ts:278](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/render-command.ts#L278)

#### Returns

`void`
