[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/spatial/octree](../README.md) / OctreeNode

# Class: OctreeNode

Defined in: [src/core/spatial/octree.ts:60](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L60)

松散八叉树节点（立方体区域：`min + size`）。

设计取舍：
 - 条目按**包围球中心**归属单个子节点（松散），不做跨节点复制 → 查询可能返回少量
   其实在节点外的条目，但**绝不会漏**（保守）；
 - `remove` 不折叠空节点：折叠会让"移动物体频繁进出"变成反复 split/merge，
   对每帧刷新的场景反而更慢；
 - 节点级测试用**外接球**（`size·√3/2`），比 AABB 测试更保守但更便宜。

## Constructors

### Constructor

> **new OctreeNode**(`minX`, `minY`, `minZ`, `size`, `depth`): `OctreeNode`

Defined in: [src/core/spatial/octree.ts:84](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L84)

#### Parameters

##### minX

`number`

区域最小角 X

##### minY

`number`

区域最小角 Y

##### minZ

`number`

区域最小角 Z

##### size

`number`

区域边长

##### depth

`number`

节点深度（根为 0）

#### Returns

`OctreeNode`

## Properties

### children

> **children**: `OctreeNode`[] \| `null` = `null`

Defined in: [src/core/spatial/octree.ts:73](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L73)

子节点（8 个）；`null` 表示叶子。

***

### depth

> `readonly` **depth**: `number`

Defined in: [src/core/spatial/octree.ts:70](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L70)

节点深度（根为 0）。

***

### entries

> **entries**: [`SpatialEntry`](../interfaces/SpatialEntry.md)[] = `[]`

Defined in: [src/core/spatial/octree.ts:75](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L75)

本节点持有的条目（仅叶子存条目）。

***

### minX

> `readonly` **minX**: `number`

Defined in: [src/core/spatial/octree.ts:62](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L62)

立方体区域最小角 X。

***

### minY

> `readonly` **minY**: `number`

Defined in: [src/core/spatial/octree.ts:64](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L64)

立方体区域最小角 Y。

***

### minZ

> `readonly` **minZ**: `number`

Defined in: [src/core/spatial/octree.ts:66](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L66)

立方体区域最小角 Z。

***

### size

> `readonly` **size**: `number`

Defined in: [src/core/spatial/octree.ts:68](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L68)

区域边长。

## Accessors

### centerX

#### Get Signature

> **get** **centerX**(): `number`

Defined in: [src/core/spatial/octree.ts:93](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L93)

区域中心 X。

##### Returns

`number`

***

### centerY

#### Get Signature

> **get** **centerY**(): `number`

Defined in: [src/core/spatial/octree.ts:95](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L95)

区域中心 Y。

##### Returns

`number`

***

### centerZ

#### Get Signature

> **get** **centerZ**(): `number`

Defined in: [src/core/spatial/octree.ts:97](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L97)

区域中心 Z。

##### Returns

`number`

## Methods

### countNodes()

> **countNodes**(): `number`

Defined in: [src/core/spatial/octree.ts:295](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L295)

节点总数（诊断用）

#### Returns

`number`

***

### insert()

> **insert**(`entry`, `maxDepth`, `maxItems`, `minNodeSize`): `void`

Defined in: [src/core/spatial/octree.ts:106](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L106)

插入条目：按包围球中心下沉到合适子节点；超容量且未达限制时分裂。

#### Parameters

##### entry

[`SpatialEntry`](../interfaces/SpatialEntry.md)

条目

##### maxDepth

`number`

最大深度

##### maxItems

`number`

叶子最大条目数（超过则尝试分裂）

##### minNodeSize

`number`

最小节点边长（小于则不继续分裂）

#### Returns

`void`

***

### queryAabb()

> **queryAabb**(`minX`, `minY`, `minZ`, `maxX`, `maxY`, `maxZ`, `out`): `void`

Defined in: [src/core/spatial/octree.ts:234](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L234)

AABB 范围查询：把与查询盒相交的条目追加到 `out`。

#### Parameters

##### minX

`number`

查询盒最小 X

##### minY

`number`

查询盒最小 Y

##### minZ

`number`

查询盒最小 Z

##### maxX

`number`

查询盒最大 X

##### maxY

`number`

查询盒最大 Y

##### maxZ

`number`

查询盒最大 Z

##### out

[`SpatialEntry`](../interfaces/SpatialEntry.md)[]

输出数组

#### Returns

`void`

***

### queryFrustum()

> **queryFrustum**(`frustum`, `out`): `void`

Defined in: [src/core/spatial/octree.ts:179](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L179)

视锥查询：把可能可见的条目追加到 `out`（保守，不会漏）。

#### Parameters

##### frustum

[`Frustum`](../../../../math/frustum/classes/Frustum.md)

视锥

##### out

[`SpatialEntry`](../interfaces/SpatialEntry.md)[]

输出数组

#### Returns

`void`

***

### querySphere()

> **querySphere**(`cx`, `cy`, `cz`, `radius`, `out`): `void`

Defined in: [src/core/spatial/octree.ts:202](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L202)

球范围查询：把与查询球相交的条目追加到 `out`。

#### Parameters

##### cx

`number`

查询球心 X

##### cy

`number`

查询球心 Y

##### cz

`number`

查询球心 Z

##### radius

`number`

查询半径

##### out

[`SpatialEntry`](../interfaces/SpatialEntry.md)[]

输出数组

#### Returns

`void`

***

### raycast()

> **raycast**(`ray`, `out`): `void`

Defined in: [src/core/spatial/octree.ts:264](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L264)

射线查询：把与 AABB 粗命中的条目（含距离）追加到 `out`。

#### Parameters

##### ray

[`Ray`](../../../../math/ray/classes/Ray.md)

射线

##### out

[`SpatialRayHit`](../interfaces/SpatialRayHit.md)[]

输出数组

#### Returns

`void`

***

### remove()

> **remove**(`entry`): `boolean`

Defined in: [src/core/spatial/octree.ts:128](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/spatial/octree.ts#L128)

移除条目（借助 `entry.node` O(1) 定位，不折叠空节点）。

#### Parameters

##### entry

[`SpatialEntry`](../interfaces/SpatialEntry.md)

条目

#### Returns

`boolean`

是否成功移除
