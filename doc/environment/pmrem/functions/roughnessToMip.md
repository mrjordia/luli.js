[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [environment/pmrem](../README.md) / roughnessToMip

# Function: roughnessToMip()

> **roughnessToMip**(`roughness`, `mipCount`): `number`

Defined in: [src/environment/pmrem.ts:128](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/environment/pmrem.ts#L128)

粗糙度转 mip 级（与 ADR §4.3 的 `roughness * (mipCount - 1)` 一致）。

## Parameters

### roughness

`number`

粗糙度（`[0,1]`）

### mipCount

`number`

mip 总数

## Returns

`number`

浮点 mip 级
