[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [math/algebra](../README.md) / InvertMat33

# Function: InvertMat33()

> **InvertMat33**(`target`, `out`): [`Matrix33`](../../matrix33/classes/Matrix33.md)

Defined in: [src/math/algebra.ts:472](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/math/algebra.ts#L472)

3×3 矩阵求逆（行列式接近 0 时返回单位阵并打印错误）。

## Parameters

### target

[`Matrix33`](../../matrix33/classes/Matrix33.md)

源矩阵

### out

[`Matrix33`](../../matrix33/classes/Matrix33.md)

输出逆矩阵

## Returns

[`Matrix33`](../../matrix33/classes/Matrix33.md)

写入结果后的 `out`
