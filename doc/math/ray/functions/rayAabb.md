[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/ray](../README.md) / rayAabb

# Function: rayAabb()

> **rayAabb**(`ray`, `min`, `max`): `number`

Defined in: [src/math/ray.ts:170](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L170)

射线 × AABB（`Vector3` 便利版；`min` 取 xyz 最小值、`max` 取最大值）。

## Parameters

### ray

[`Ray`](../classes/Ray.md)

射线

### min

[`Vector3`](../../vector3/classes/Vector3.md)

AABB 最小角点

### max

[`Vector3`](../../vector3/classes/Vector3.md)

AABB 最大角点

## Returns

`number`

命中距离 `t`；未命中返回 -1
