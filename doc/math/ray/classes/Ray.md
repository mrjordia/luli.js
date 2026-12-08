[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/ray](../README.md) / Ray

# Class: Ray

Defined in: [src/math/ray.ts:10](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L10)

射线（世界空间；`direction` 应为单位向量，`t` 即世界距离）。

引擎此前**没有任何相交测试**（ADR-0004 §2.2 第 6 条），空间索引与拾取都依赖这里。
约定：所有 `ray*` 函数**未命中返回 -1**，命中返回 `t`（`tMin ≤ t ≤ tMax`）。

## Constructors

### Constructor

> **new Ray**(): `Ray`

#### Returns

`Ray`

## Properties

### direction

> `readonly` **direction**: [`Vector3`](../../vector3/classes/Vector3.md)

Defined in: [src/math/ray.ts:14](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L14)

射线方向（应为单位向量，默认指向 `-Z`）。

***

### origin

> `readonly` **origin**: [`Vector3`](../../vector3/classes/Vector3.md)

Defined in: [src/math/ray.ts:12](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L12)

射线起点（世界空间）。

***

### tMax

> **tMax**: `number` = `Infinity`

Defined in: [src/math/ray.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L18)

最远命中距离上限（默认无穷大）。

***

### tMin

> **tMin**: `number` = `0`

Defined in: [src/math/ray.ts:16](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L16)

最近命中距离下限（默认 0）。

## Methods

### copy()

> **copy**(`other`): `Ray`

Defined in: [src/math/ray.ts:45](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L45)

复制另一条射线的全部参数。

#### Parameters

##### other

`Ray`

源射线

#### Returns

`Ray`

自身，支持链式调用

***

### getPointAt()

> **getPointAt**(`t`, `out`): [`Vector3`](../../vector3/classes/Vector3.md)

Defined in: [src/math/ray.ts:50](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L50)

取射线上一点：`origin + direction * t`

#### Parameters

##### t

`number`

##### out

[`Vector3`](../../vector3/classes/Vector3.md)

#### Returns

[`Vector3`](../../vector3/classes/Vector3.md)

***

### set()

> **set**(`origin`, `direction`, `tMin?`, `tMax?`): `Ray`

Defined in: [src/math/ray.ts:28](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L28)

设置射线参数（`direction` 应已归一化）。

#### Parameters

##### origin

[`Vector3`](../../vector3/classes/Vector3.md)

起点

##### direction

[`Vector3`](../../vector3/classes/Vector3.md)

方向（单位向量）

##### tMin?

`number` = `0`

最近距离下限，默认 0

##### tMax?

`number` = `Infinity`

最远距离上限，默认无穷大

#### Returns

`Ray`

自身，支持链式调用
