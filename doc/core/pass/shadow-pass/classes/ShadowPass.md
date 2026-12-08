[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/pass/shadow-pass](../README.md) / ShadowPass

# Class: ShadowPass

Defined in: [src/core/pass/shadow-pass.ts:95](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/shadow-pass.ts#L95)

阴影 Pass：为投射阴影的灯光渲染阴影贴图（方向光级联 / 点光 cube）。

## Remarks

早于几何 Pass 执行；阴影任务按视口隔离，避免多视口重复编译 / 覆盖阴影图。

## Extends

- [`RenderPass`](../../render-pass/classes/RenderPass.md)

## Constructors

### Constructor

> **new ShadowPass**(): `ShadowPass`

#### Returns

`ShadowPass`

#### Inherited from

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`constructor`](../../render-pass/classes/RenderPass.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/pass/render-pass.ts:19](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/render-pass.ts#L19)

#### Inherited from

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`enabled`](../../render-pass/classes/RenderPass.md#enabled)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/pass/render-pass.ts:15](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/render-pass.ts#L15)

#### Inherited from

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`id`](../../render-pass/classes/RenderPass.md#id)

***

### name

> `readonly` **name**: [`SHADOW`](../../../../constant/enumerations/PASS_NAME.md#shadow) = `PASS_NAME.SHADOW`

Defined in: [src/core/pass/shadow-pass.ts:96](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/shadow-pass.ts#L96)

#### Overrides

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`name`](../../render-pass/classes/RenderPass.md#name)

***

### priority

> `readonly` **priority**: [`SHADOW`](../../../../constant/enumerations/PASS_PRIORITY.md#shadow) = `PASS_PRIORITY.SHADOW`

Defined in: [src/core/pass/shadow-pass.ts:97](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/shadow-pass.ts#L97)

#### Overrides

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`priority`](../../render-pass/classes/RenderPass.md#priority)

## Methods

### destroy()

> **destroy**(): `void`

Defined in: [src/core/pass/shadow-pass.ts:879](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/shadow-pass.ts#L879)

#### Returns

`void`

#### Overrides

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`destroy`](../../render-pass/classes/RenderPass.md#destroy)

***

### prepare()

> **prepare**(`renderer`, `viewport?`): `void`

Defined in: [src/core/pass/shadow-pass.ts:332](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/shadow-pass.ts#L332)

#### Parameters

##### renderer

[`Renderer`](../../../renderer/classes/Renderer.md)

##### viewport?

[`Viewport`](../../../viewport/classes/Viewport.md)

#### Returns

`void`

#### Overrides

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`prepare`](../../render-pass/classes/RenderPass.md#prepare)

***

### render()

> **render**(`renderer`, `viewport`): `void`

Defined in: [src/core/pass/shadow-pass.ts:876](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/pass/shadow-pass.ts#L876)

#### Parameters

##### renderer

[`Renderer`](../../../renderer/classes/Renderer.md)

##### viewport

[`Viewport`](../../../viewport/classes/Viewport.md)

#### Returns

`void`

#### Overrides

[`RenderPass`](../../render-pass/classes/RenderPass.md).[`render`](../../render-pass/classes/RenderPass.md#render)
