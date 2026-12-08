[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/ray](../README.md) / rayTriangleAt

# Function: rayTriangleAt()

> **rayTriangleAt**(`ray`, `ax`, `ay`, `az`, `bx`, `by`, `bz`, `cx`, `cy`, `cz`): `number`

Defined in: [src/math/ray.ts:193](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/ray.ts#L193)

射线 × 三角形（Möller–Trumbore，双面命中）。

## Parameters

### ray

[`Ray`](../classes/Ray.md)

射线

### ax

`number`

顶点 A X

### ay

`number`

顶点 A Y

### az

`number`

顶点 A Z

### bx

`number`

顶点 B X

### by

`number`

顶点 B Y

### bz

`number`

顶点 B Z

### cx

`number`

顶点 C X

### cy

`number`

顶点 C Y

### cz

`number`

顶点 C Z

## Returns

`number`

命中距离 `t`；未命中返回 -1

## Remarks

直接接收 9 个分量而不是 3 个 `Vector3`：精确拾取需在三角形循环里调用，
避免为每个三角形构造临时对象。
