[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/entity](../README.md) / Entity

# Class: Entity

Defined in: [src/core/entity.ts:30](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L30)

场景实体（Ecs 中的节点 / 对象）。

## Remarks

每个实体自带一个 [TransformComponent](../../transform-component/classes/TransformComponent.md)，并可挂载任意多个 [Component](../../component/classes/Component.md)。
支持父子层级（[Entity.add](#add)/[Entity.remove](#remove)），世界矩阵由 `TransformSystem` 每帧计算。
组件增删 / 子树增删会触发所属场景的结构版本号自增（`Scene.revision`）。

## Constructors

### Constructor

> **new Entity**(`name`): `Entity`

Defined in: [src/core/entity.ts:87](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L87)

#### Parameters

##### name

`string`

#### Returns

`Entity`

## Properties

### children

> **children**: `Entity`[] = `[]`

Defined in: [src/core/entity.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L35)

***

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/entity.ts:36](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L36)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/entity.ts:32](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L32)

***

### name

> **name**: `string` = `'Entity'`

Defined in: [src/core/entity.ts:33](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L33)

***

### parent

> **parent**: `Entity` \| `null` = `null`

Defined in: [src/core/entity.ts:34](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L34)

## Accessors

### ownerScene

#### Get Signature

> **get** **ownerScene**(): [`Scene`](../../scene/classes/Scene.md) \| `null`

Defined in: [src/core/entity.ts:69](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L69)

所属场景；未加入任何场景时为 null

##### Returns

[`Scene`](../../scene/classes/Scene.md) \| `null`

***

### position

#### Get Signature

> **get** **position**(): [`Vector3`](../../../math/vector3/classes/Vector3.md)

Defined in: [src/core/entity.ts:51](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L51)

##### Returns

[`Vector3`](../../../math/vector3/classes/Vector3.md)

***

### rotation

#### Get Signature

> **get** **rotation**(): [`Quaternion`](../../../math/quaternion/classes/Quaternion.md)

Defined in: [src/core/entity.ts:54](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L54)

##### Returns

[`Quaternion`](../../../math/quaternion/classes/Quaternion.md)

***

### scale

#### Get Signature

> **get** **scale**(): [`Vector3`](../../../math/vector3/classes/Vector3.md)

Defined in: [src/core/entity.ts:57](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L57)

##### Returns

[`Vector3`](../../../math/vector3/classes/Vector3.md)

***

### transformComponent

#### Get Signature

> **get** **transformComponent**(): [`TransformComponent`](../../transform-component/classes/TransformComponent.md)

Defined in: [src/core/entity.ts:64](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L64)

##### Returns

[`TransformComponent`](../../transform-component/classes/TransformComponent.md)

***

### worldMatrix

#### Get Signature

> **get** **worldMatrix**(): [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/core/entity.ts:60](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L60)

##### Returns

[`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

## Methods

### add()

> **add**(`child`): `this`

Defined in: [src/core/entity.ts:132](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L132)

#### Parameters

##### child

`Entity`

#### Returns

`this`

***

### addComponent()

> **addComponent**(`component`): `this`

Defined in: [src/core/entity.ts:93](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L93)

#### Parameters

##### component

[`Component`](../../component/classes/Component.md)

#### Returns

`this`

***

### bindOwnerScene()

> **bindOwnerScene**(`scene`): `void`

Defined in: [src/core/entity.ts:80](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L80)

绑定 / 解绑所属场景，并递归覆盖整棵子树。

**内部 API**：由 `Scene.add` / `Scene.remove` / `Entity.add` / `Entity.remove` 调用，
调用方负责随后触发一次 `Scene.invalidate()`（避免逐节点重复自增版本号）。
递归是必要的：子树可能来自另一个场景（跨场景移动实体），必须整体改绑。

#### Parameters

##### scene

[`Scene`](../../scene/classes/Scene.md) \| `null`

#### Returns

`void`

***

### destroy()

> **destroy**(): `void`

Defined in: [src/core/entity.ts:161](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L161)

递归销毁实体：子实体 → 组件资源 → 从父实体移除。

#### Returns

`void`

***

### getComponent()

> **getComponent**\<`T`\>(`type`): `T` \| `null`

Defined in: [src/core/entity.ts:104](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L104)

#### Type Parameters

##### T

`T` *extends* [`Component`](../../component/classes/Component.md)

#### Parameters

##### type

[`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

#### Returns

`T` \| `null`

***

### getComponentInHierarchy()

> **getComponentInHierarchy**\<`T`\>(`type`): `T` \| `null`

Defined in: [src/core/entity.ts:112](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L112)

沿当前实体到父链查找组件。
用于 glTF 多 primitive：Skeleton/Animation 挂在节点实体上，Mesh 挂在 primitive 子实体上。

#### Type Parameters

##### T

`T` *extends* [`Component`](../../component/classes/Component.md)

#### Parameters

##### type

[`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

#### Returns

`T` \| `null`

***

### remove()

> **remove**(`child`): `this`

Defined in: [src/core/entity.ts:144](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L144)

#### Parameters

##### child

`Entity`

#### Returns

`this`

***

### removeComponent()

> **removeComponent**(`type`): `this`

Defined in: [src/core/entity.ts:122](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L122)

#### Parameters

##### type

[`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

#### Returns

`this`

***

### update()

> **update**(`delta`): `void`

Defined in: [src/core/entity.ts:156](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/entity.ts#L156)

#### Parameters

##### delta

`number`

#### Returns

`void`
