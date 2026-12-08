[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/scene](../README.md) / Scene

# Class: Scene

Defined in: [src/core/scene.ts:79](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L79)

场景：实体树的根容器，并持有全局配置（雾 / 环境 IBL / 天空盒）。

## Remarks

通过 [Scene.add](#add)/[Scene.remove](#remove) 管理根实体，[Scene.queryEntities](#queryentities) 支持按名称 / 组件检索。
结构变化（实体 / 组件增删）会自增 `revision`，供按结构建缓存的消费者（如空间索引）判断是否重建。
空间索引为 opt-in，见 [Scene.createSpatialIndex](#createspatialindex)。

## Example

```ts
const scene = new Scene({ fog: { type: FOG_TYPE.LINEAR, color: 0x000000, near: 10, far: 100, density: null } });
const root = new Entity('root');
scene.add(root);
```

## Constructors

### Constructor

> **new Scene**(`config?`): `Scene`

Defined in: [src/core/scene.ts:132](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L132)

#### Parameters

##### config?

`Partial`\<[`SceneConfig`](../interfaces/SceneConfig.md)\> = `{}`

#### Returns

`Scene`

## Properties

### config

> **config**: `Required`\<[`SceneConfig`](../interfaces/SceneConfig.md)\>

Defined in: [src/core/scene.ts:80](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L80)

## Accessors

### revision

#### Get Signature

> **get** **revision**(): `number`

Defined in: [src/core/scene.ts:93](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L93)

结构版本号（只读）

##### Returns

`number`

***

### rootEntities

#### Get Signature

> **get** **rootEntities**(): [`Entity`](../../entity/classes/Entity.md)[]

Defined in: [src/core/scene.ts:142](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L142)

##### Returns

[`Entity`](../../entity/classes/Entity.md)[]

***

### spatialIndex

#### Get Signature

> **get** **spatialIndex**(): [`SpatialIndex`](../../spatial/spatial-index/classes/SpatialIndex.md) \| `null`

Defined in: [src/core/scene.ts:111](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L111)

##### Returns

[`SpatialIndex`](../../spatial/spatial-index/classes/SpatialIndex.md) \| `null`

## Methods

### add()

> **add**(`entity`, `parent?`): `this`

Defined in: [src/core/scene.ts:144](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L144)

#### Parameters

##### entity

[`Entity`](../../entity/classes/Entity.md)

##### parent?

[`Entity`](../../entity/classes/Entity.md)

#### Returns

`this`

***

### clear()

> **clear**(): `this`

Defined in: [src/core/scene.ts:221](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L221)

#### Returns

`this`

***

### createSpatialIndex()

> **createSpatialIndex**(`options?`): [`SpatialIndex`](../../spatial/spatial-index/classes/SpatialIndex.md)

Defined in: [src/core/scene.ts:121](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L121)

创建（或替换）空间索引。

**opt-in**：默认不创建 —— 对 <1k 物体的场景，构建 + 维护成本高于线性遍历
（ADR-0004 §6.1 有量化对比表）。

#### Parameters

##### options?

[`SpatialIndexOptions`](../../spatial/spatial-index/interfaces/SpatialIndexOptions.md)

#### Returns

[`SpatialIndex`](../../spatial/spatial-index/classes/SpatialIndex.md)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/core/scene.ts:235](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L235)

#### Returns

`void`

***

### destroySpatialIndex()

> **destroySpatialIndex**(): `void`

Defined in: [src/core/scene.ts:127](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L127)

#### Returns

`void`

***

### getEntityById()

> **getEntityById**(`id`): [`Entity`](../../entity/classes/Entity.md) \| `null`

Defined in: [src/core/scene.ts:217](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L217)

#### Parameters

##### id

`string`

#### Returns

[`Entity`](../../entity/classes/Entity.md) \| `null`

***

### invalidate()

> **invalidate**(): `this`

Defined in: [src/core/scene.ts:103](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L103)

手动通知"结构已变化"。

正常路径已由 `Scene.add/remove/clear/destroy` 与 `Entity.addComponent/removeComponent/
add/remove/destroy` 自动触发；此方法仅用于无法被这些钩子覆盖的场景。

#### Returns

`this`

***

### queryEntities()

> **queryEntities**(`options`): [`Entity`](../../entity/classes/Entity.md)[]

Defined in: [src/core/scene.ts:194](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L194)

#### Parameters

##### options

[`EntityQueryOptions`](../../entity/interfaces/EntityQueryOptions.md)

#### Returns

[`Entity`](../../entity/classes/Entity.md)[]

***

### remove()

> **remove**(`entity`): `this`

Defined in: [src/core/scene.ts:169](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L169)

#### Parameters

##### entity

[`Entity`](../../entity/classes/Entity.md)

#### Returns

`this`
