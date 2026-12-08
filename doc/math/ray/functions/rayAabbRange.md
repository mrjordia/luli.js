[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/ray](../README.md) / rayAabbRange

# Function: rayAabbRange()

> **rayAabbRange**(`ray`, `minX`, `minY`, `minZ`, `maxX`, `maxY`, `maxZ`): `number`

Defined in: [src/math/ray.ts:124](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L124)

射线 × AABB（slab 法）。

## Parameters

### ray

[`Ray`](../classes/Ray.md)

射线

### minX

`number`

AABB 最小 X

### minY

`number`

AABB 最小 Y

### minZ

`number`

AABB 最小 Z

### maxX

`number`

AABB 最大 X

### maxY

`number`

AABB 最大 Y

### maxZ

`number`

AABB 最大 Z

## Returns

`number`

命中距离 `t`（进入包围盒的距离）；未命中返回 -1

## Remarks

刻意**不对 `1/0` 做分支**：`Infinity` 参与 `min/max` 时结果依然正确（标准做法），
分支反而更容易写错轴方向。
