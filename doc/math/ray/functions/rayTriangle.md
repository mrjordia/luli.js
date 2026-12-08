[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/ray](../README.md) / rayTriangle

# Function: rayTriangle()

> **rayTriangle**(`ray`, `a`, `b`, `c`): `number`

Defined in: [src/math/ray.ts:240](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L240)

射线 × 三角形（`Vector3` 便利版）。

## Parameters

### ray

[`Ray`](../classes/Ray.md)

射线

### a

[`Vector3`](../../vector3/classes/Vector3.md)

顶点 A

### b

[`Vector3`](../../vector3/classes/Vector3.md)

顶点 B

### c

[`Vector3`](../../vector3/classes/Vector3.md)

顶点 C

## Returns

`number`

命中距离 `t`；未命中返回 -1
