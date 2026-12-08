[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/algebra](../README.md) / Equals

# Function: Equals()

> **Equals**\<`T`\>(`a`, `b`): `boolean`

Defined in: [src/math/algebra.ts:360](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/algebra.ts#L360)

判断两个图元是否近似相等（各分量差均在 [EPSILON](../variables/EPSILON.md) 容差内）。

## Type Parameters

### T

`T` *extends* [`AbstractAlgebraPrimitive`](../../abstract-algebra-primitive/classes/AbstractAlgebraPrimitive.md)

## Parameters

### a

`T`

图元 a

### b

`T`

图元 b

## Returns

`boolean`

近似相等返回 `true`
