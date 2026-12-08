[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/algebra](../README.md) / Normalize

# Function: Normalize()

> **Normalize**\<`T`\>(`a`, `out`): `number`

Defined in: [src/math/algebra.ts:907](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/algebra.ts#L907)

归一化图元：将 `a` 归一化写入 `out`。

## Type Parameters

### T

`T` *extends* [`AbstractAlgebraPrimitive`](../../abstract-algebra-primitive/classes/AbstractAlgebraPrimitive.md)

## Parameters

### a

`T`

源图元

### out

`T`

输出（归一化结果）

## Returns

`number`

原长度的倒数（可用于复用缩放因子）；零向量时返回 0 并把 `out` 置零
