[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/base-points-component](../README.md) / BasePointsComponent

# Class: BasePointsComponent

Defined in: [src/graphic/base-points-component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/base-points-component.ts#L11)

点图形组件（点几何 + 点材质）。

## Extends

- [`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md)

## Constructors

### Constructor

> **new BasePointsComponent**(`geometry`, `material`, `config?`): `BasePointsComponent`

Defined in: [src/graphic/base-points-component.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/base-points-component.ts#L13)

#### Parameters

##### geometry

[`BasePointsGeometry`](../../../geometry/base-points-geometry/classes/BasePointsGeometry.md)

##### material

[`BasePointsMaterial`](../../../material/base-points-material/classes/BasePointsMaterial.md)

##### config?

`Partial`\<[`BasePointsComponentConfig`](../interfaces/BasePointsComponentConfig.md)\> = `{}`

#### Returns

`BasePointsComponent`

#### Overrides

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`constructor`](../../graphic-component/classes/GraphicComponent.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/component.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L27)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`enabled`](../../graphic-component/classes/GraphicComponent.md#enabled)

***

### entity

> **entity**: [`Entity`](../../../core/entity/classes/Entity.md) \| `null` = `null`

Defined in: [src/core/component.ts:26](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L26)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`entity`](../../graphic-component/classes/GraphicComponent.md#entity)

***

### geometry

> **geometry**: [`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

Defined in: [src/graphic/graphic-component.ts:39](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L39)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`geometry`](../../graphic-component/classes/GraphicComponent.md#geometry)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/component.ts:23](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L23)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`id`](../../graphic-component/classes/GraphicComponent.md#id)

***

### material

> **material**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/graphic/graphic-component.ts:40](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L40)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`material`](../../graphic-component/classes/GraphicComponent.md#material)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/component.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L24)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`name`](../../graphic-component/classes/GraphicComponent.md#name)

***

### ownsGeometry

> **ownsGeometry**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:50](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L50)

资源所有权标记。
默认 false：glTF 实例会共享同一份 geometry/material，组件销毁时绝不能触碰；
只有"自己 new 出来、确定独占"的资源才应置为 true。

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`ownsGeometry`](../../graphic-component/classes/GraphicComponent.md#ownsgeometry)

***

### ownsMaterial

> **ownsMaterial**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:51](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L51)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`ownsMaterial`](../../graphic-component/classes/GraphicComponent.md#ownsmaterial)

***

### renderingGroupId

> **renderingGroupId**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:43](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L43)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`renderingGroupId`](../../graphic-component/classes/GraphicComponent.md#renderinggroupid)

***

### renderOrder

> **renderOrder**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:42](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L42)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`renderOrder`](../../graphic-component/classes/GraphicComponent.md#renderorder)

***

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L25)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`type`](../../graphic-component/classes/GraphicComponent.md#type)

## Accessors

### castShadow

#### Get Signature

> **get** **castShadow**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:100](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L100)

##### Returns

`boolean`

#### Set Signature

> **set** **castShadow**(`value`): `void`

Defined in: [src/graphic/graphic-component.ts:104](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L104)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`castShadow`](../../graphic-component/classes/GraphicComponent.md#castshadow)

***

### localAabb

#### Get Signature

> **get** **localAabb**(): [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/graphic/graphic-component.ts:146](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L146)

阴影范围计算用 AABB（本地空间）。
语义同 [localBoundingSphere](../../graphic-component/classes/GraphicComponent.md#localboundingsphere)：默认取几何体，实例化组件覆盖为聚合包围盒。

##### Returns

[`Aabb`](../../../math/aabb/classes/Aabb.md)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`localAabb`](../../graphic-component/classes/GraphicComponent.md#localaabb)

***

### localBoundingSphere

#### Get Signature

> **get** **localBoundingSphere**(): [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/graphic/graphic-component.ts:138](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L138)

剔除用包围球（本地空间）。
默认取几何体的模型包围球；实例化组件覆盖为"全部实例聚合"的包围球，
从而保持几何体的包围体语义不被污染。

##### Returns

[`Sphere`](../../../math/sphere/classes/Sphere.md)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`localBoundingSphere`](../../graphic-component/classes/GraphicComponent.md#localboundingsphere)

***

### passMaterials

#### Get Signature

> **get** **passMaterials**(): readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:72](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L72)

额外绘制趟材质（只读视图）

##### Returns

readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`passMaterials`](../../graphic-component/classes/GraphicComponent.md#passmaterials)

***

### receiveShadow

#### Get Signature

> **get** **receiveShadow**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:92](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L92)

##### Returns

`boolean`

#### Set Signature

> **set** **receiveShadow**(`value`): `void`

Defined in: [src/graphic/graphic-component.ts:96](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L96)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`receiveShadow`](../../graphic-component/classes/GraphicComponent.md#receiveshadow)

***

### renderable

#### Get Signature

> **get** **renderable**(): [`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

Defined in: [src/graphic/graphic-component.ts:129](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L129)

本次绘制的顶点输入源。
默认直接使用几何体；实例化组件覆盖为"几何体 + 实例缓冲"的组合对象，
渲染层因此无需感知实例化细节。

##### Returns

[`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`renderable`](../../graphic-component/classes/GraphicComponent.md#renderable)

***

### visible

#### Get Signature

> **get** **visible**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:116](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L116)

可见性开关（与 three.js `Object3D.visible` / Babylon `isVisible` 同名）。

**它是 `Component.enabled` 的访问器别名，不是独立状态**（ADR-0004 D1）：
 - `visible = false` ⇒ 不产生渲染项、不投射也不接收阴影（与对标引擎一致）；
 - 不进入管线特征签名（`abstract-material.ts` 的 `featureKey`），不触发管线重建；
 - 动画 / 变换等其它组件继续工作 —— 需要"只停某一个组件"时直接用组件级 `enabled`。

##### Returns

`boolean`

#### Set Signature

> **set** **visible**(`value`): `void`

Defined in: [src/graphic/graphic-component.ts:120](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L120)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`visible`](../../graphic-component/classes/GraphicComponent.md#visible)

## Methods

### addPassMaterial()

> **addPassMaterial**(`material`): `void`

Defined in: [src/graphic/graphic-component.ts:77](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L77)

追加一个绘制趟（重复材质忽略）；变更在下一帧生效

#### Parameters

##### material

[`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`addPassMaterial`](../../graphic-component/classes/GraphicComponent.md#addpassmaterial)

***

### clearPassMaterials()

> **clearPassMaterials**(): `void`

Defined in: [src/graphic/graphic-component.ts:88](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L88)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`clearPassMaterials`](../../graphic-component/classes/GraphicComponent.md#clearpassmaterials)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/graphic/graphic-component.ts:151](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L151)

按所有权标记释放独占的 geometry/material；共享资源不受影响

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`destroy`](../../graphic-component/classes/GraphicComponent.md#destroy)

***

### onAttach()

> **onAttach**(`entity`): `void`

Defined in: [src/core/component.ts:34](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L34)

#### Parameters

##### entity

[`Entity`](../../../core/entity/classes/Entity.md)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`onAttach`](../../graphic-component/classes/GraphicComponent.md#onattach)

***

### onDetach()

> **onDetach**(): `void`

Defined in: [src/core/component.ts:38](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L38)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`onDetach`](../../graphic-component/classes/GraphicComponent.md#ondetach)

***

### removePassMaterial()

> **removePassMaterial**(`material`): `void`

Defined in: [src/graphic/graphic-component.ts:82](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L82)

#### Parameters

##### material

[`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`removePassMaterial`](../../graphic-component/classes/GraphicComponent.md#removepassmaterial)
