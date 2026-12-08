[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/algebra](../README.md) / Normalized

# Function: Normalized()

> **Normalized**\<`T`\>(`a`, `out?`): `T`

Defined in: [src/math/algebra.ts:925](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/algebra.ts#L925)

归一化图元并返回结果。

## Type Parameters

### T

`T` *extends* [`AbstractAlgebraPrimitive`](../../abstract-algebra-primitive/classes/AbstractAlgebraPrimitive.md)

## Parameters

### a

`T`

源图元

### out?

`T`

输出；省略时原地写回 `a`

## Returns

`T`

归一化后的图元（省略 `out` 时为 `a`）
