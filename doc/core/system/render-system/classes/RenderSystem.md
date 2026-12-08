[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/system/render-system](../README.md) / RenderSystem

# Class: RenderSystem

Defined in: [src/core/system/render-system.ts:33](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-system.ts#L33)

渲染系统：遍历场景、按材质 / 排序键收集绘制命令（供 `GeometryPass` 提交）。

## Extends

- [`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md)

## Constructors

### Constructor

> **new RenderSystem**(`renderer`): `RenderSystem`

Defined in: [src/core/system/render-system.ts:41](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-system.ts#L41)

#### Parameters

##### renderer

[`Renderer`](../../../renderer/classes/Renderer.md)

#### Returns

`RenderSystem`

#### Overrides

[`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md).[`constructor`](../../abstract-system/classes/AbstractSystem.md#constructor)

## Properties

### id

> `readonly` **id**: `string`

Defined in: [src/core/system/abstract-system.ts:12](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/abstract-system.ts#L12)

#### Inherited from

[`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md).[`id`](../../abstract-system/classes/AbstractSystem.md#id)

***

### priority

> `readonly` **priority**: `number` = `SYSTEM_PRIORITY.RENDER`

Defined in: [src/core/system/render-system.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-system.ts#L35)

#### Overrides

[`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md).[`priority`](../../abstract-system/classes/AbstractSystem.md#priority)

***

### type

> `readonly` **type**: [`RENDER`](../../../../constant/enumerations/SYSTEM_TYPE.md#render) = `SYSTEM_TYPE.RENDER`

Defined in: [src/core/system/render-system.ts:34](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-system.ts#L34)

#### Overrides

[`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md).[`type`](../../abstract-system/classes/AbstractSystem.md#type)

## Methods

### collectDrawCommands()

> **collectDrawCommands**(`renderer`, `entities`, `viewport`): `void`

Defined in: [src/core/system/render-system.ts:46](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-system.ts#L46)

#### Parameters

##### renderer

[`Renderer`](../../../renderer/classes/Renderer.md)

##### entities

[`Entity`](../../../entity/classes/Entity.md)[]

##### viewport

[`Viewport`](../../../viewport/classes/Viewport.md)

#### Returns

`void`

***

### destroy()

> **destroy**(): `void`

Defined in: [src/core/system/render-system.ts:214](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-system.ts#L214)

#### Returns

`void`

#### Overrides

[`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md).[`destroy`](../../abstract-system/classes/AbstractSystem.md#destroy)

***

### render()

> **render**(): `void`

Defined in: [src/core/system/render-system.ts:203](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-system.ts#L203)

#### Returns

`void`

#### Overrides

[`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md).[`render`](../../abstract-system/classes/AbstractSystem.md#render)

***

### update()?

> `optional` **update**(`delta`, `entities`, `frameId?`): `void`

Defined in: [src/core/system/abstract-system.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/abstract-system.ts#L27)

#### Parameters

##### delta

`number`

帧间隔（秒）

##### entities

[`Entity`](../../../entity/classes/Entity.md)[]

场景根实体

##### frameId?

`number`

引擎帧号；用于跨 Viewport 去重，可省略

#### Returns

`void`

#### Inherited from

[`AbstractSystem`](../../abstract-system/classes/AbstractSystem.md).[`update`](../../abstract-system/classes/AbstractSystem.md#update)
