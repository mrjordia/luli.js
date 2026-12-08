[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/viewport](../README.md) / PickOptions

# Interface: PickOptions

Defined in: [src/core/viewport.ts:147](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L147)

拾取（射线拾取）选项。

## Properties

### componentTypes?

> `optional` **componentTypes?**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)[]

Defined in: [src/core/viewport.ts:153](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L153)

默认 `MESH / INSTANCED_MESH / LOD_MESH`

***

### includeInstances?

> `optional` **includeInstances?**: `boolean`

Defined in: [src/core/viewport.ts:151](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L151)

默认 `true`：实例批内逐实例判定并返回 `instanceIndex`

***

### maxResults?

> `optional` **maxResults?**: `number`

Defined in: [src/core/viewport.ts:155](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L155)

保留字段（当前只返回最近的一个命中）

***

### precise?

> `optional` **precise?**: `boolean`

Defined in: [src/core/viewport.ts:149](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L149)

默认 `false`：包围球判定。`true`：三角级精确（仅 `AbstractIndexedGeometry`）
