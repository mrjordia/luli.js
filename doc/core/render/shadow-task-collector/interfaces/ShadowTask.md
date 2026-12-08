[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/shadow-task-collector](../README.md) / ShadowTask

# Interface: ShadowTask

Defined in: [src/core/render/shadow-task-collector.ts:33](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L33)

阴影任务（单个投射灯光的一次阴影渲染任务）。

## Properties

### arraySliceIndex

> **arraySliceIndex**: `number`

Defined in: [src/core/render/shadow-task-collector.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L35)

***

### bindGroup

> **bindGroup**: `GPUBindGroup`

Defined in: [src/core/render/shadow-task-collector.ts:41](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L41)

***

### casters

> **casters**: [`ShadowCasterItem`](ShadowCasterItem.md)[]

Defined in: [src/core/render/shadow-task-collector.ts:42](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L42)

***

### depthView

> **depthView**: `GPUTextureView`

Defined in: [src/core/render/shadow-task-collector.ts:39](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L39)

***

### light

> **light**: [`AbstractLightComponent`](../../../../light/abstract-light-component/classes/AbstractLightComponent.md)

Defined in: [src/core/render/shadow-task-collector.ts:34](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L34)

***

### pipeline

> **pipeline**: `GPURenderPipeline`

Defined in: [src/core/render/shadow-task-collector.ts:40](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L40)

***

### shadowBias

> **shadowBias**: `number`

Defined in: [src/core/render/shadow-task-collector.ts:38](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L38)

***

### shadowMapSize

> **shadowMapSize**: `number`

Defined in: [src/core/render/shadow-task-collector.ts:37](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L37)

***

### shadowViewProj

> **shadowViewProj**: [`Matrix44`](../../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/core/render/shadow-task-collector.ts:36](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L36)

***

### viewportId?

> `optional` **viewportId?**: `string`

Defined in: [src/core/render/shadow-task-collector.ts:48](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/shadow-task-collector.ts#L48)

归属的 Viewport id。
多视口场景下阴影任务必须按视口隔离：每个视口有独立的 LightSystem
（独立阴影图与 bindGroup），互相复用会写错纹理并重复提交。
