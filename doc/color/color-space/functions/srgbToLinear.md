[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [color/color-space](../README.md) / srgbToLinear

# Function: srgbToLinear()

> **srgbToLinear**(`value`): `number`

Defined in: [src/color/color-space.ts:44](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/color/color-space.ts#L44)

sRGB 分量（`0..1`）转线性 sRGB。

## Parameters

### value

`number`

sRGB 分量（钳制到 `[0,1]`；非有限值按 0 处理）

## Returns

`number`

线性分量（`[0,1]`）
