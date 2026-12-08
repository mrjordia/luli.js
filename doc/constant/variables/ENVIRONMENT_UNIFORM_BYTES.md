[**luli.js API文档**](../../README.md)

***

[luli.js API文档](../../modules.md) / [constant](../README.md) / ENVIRONMENT\_UNIFORM\_BYTES

# Variable: ENVIRONMENT\_UNIFORM\_BYTES

> `const` **ENVIRONMENT\_UNIFORM\_BYTES**: `160` = `160`

Defined in: [src/constant.ts:430](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L430)

`EnvironmentUniform` 字节数：`sh: array<vec4f, 9>`（144B）+ `params: vec4f`（16B）。

`params = (intensity, specularMipCount, flags, rotation)`；
flags bit0 = 有 specular cube、bit1 = 有 SH9。
