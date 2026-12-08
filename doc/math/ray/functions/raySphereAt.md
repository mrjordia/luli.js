[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/ray](../README.md) / raySphereAt

# Function: raySphereAt()

> **raySphereAt**(`ray`, `centerX`, `centerY`, `centerZ`, `radius`): `number`

Defined in: [src/math/ray.ts:71](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L71)

射线 × 球（几何解法，假设 `direction` 已归一化）。

## Parameters

### ray

[`Ray`](../classes/Ray.md)

射线

### centerX

`number`

球心 X

### centerY

`number`

球心 Y

### centerZ

`number`

球心 Z

### radius

`number`

半径

## Returns

`number`

命中距离 `t`；未命中返回 -1

## Remarks

`oc = o - c`，`b = dot(oc, d)`，`c² = dot(oc,oc) - r²`；先取近交点，越界再取远交点。
