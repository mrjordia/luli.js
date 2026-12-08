[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/viewport](../README.md) / PickResult

# Interface: PickResult

Defined in: [src/core/viewport.ts:162](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L162)

拾取结果。

## Properties

### component

> **component**: [`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md)

Defined in: [src/core/viewport.ts:166](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L166)

命中的图形组件

***

### distance

> **distance**: `number`

Defined in: [src/core/viewport.ts:168](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L168)

世界空间沿射线距离

***

### entity

> **entity**: [`Entity`](../../entity/classes/Entity.md)

Defined in: [src/core/viewport.ts:164](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L164)

命中的实体

***

### instanceIndex?

> `optional` **instanceIndex?**: `number`

Defined in: [src/core/viewport.ts:172](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L172)

命中实例批时的实例下标（可直接用于 `setMatrixAt` / `setColorAt`）

***

### point

> **point**: [`Vector3`](../../../math/vector3/classes/Vector3.md)

Defined in: [src/core/viewport.ts:170](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L170)

世界空间命中点
