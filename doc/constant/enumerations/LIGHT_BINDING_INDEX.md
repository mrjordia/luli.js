[**luli.js API文档**](../../README.md)

***

[luli.js API文档](../../modules.md) / [constant](../README.md) / LIGHT\_BINDING\_INDEX

# Enumeration: LIGHT\_BINDING\_INDEX

Defined in: [src/constant.ts:404](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L404)

Light/Environment BindGroup（`@group(1)`）内的 binding 索引。

## Enumeration Members

### ENV\_BRDF\_LUT

> **ENV\_BRDF\_LUT**: `6`

Defined in: [src/constant.ts:414](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L414)

BRDF LUT（split-sum 的 DFG）

***

### ENV\_SAMPLER

> **ENV\_SAMPLER**: `7`

Defined in: [src/constant.ts:416](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L416)

环境采样器（LINEAR + CLAMP_TO_EDGE，cube 需要）

***

### ENV\_SPECULAR

> **ENV\_SPECULAR**: `5`

Defined in: [src/constant.ts:412](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L412)

预过滤镜面 cube（PMREM mip 链）

***

### ENVIRONMENT

> **ENVIRONMENT**: `4`

Defined in: [src/constant.ts:410](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L410)

环境参数 UBO（SH9 + params，160B）

***

### LIGHT\_PARAMS

> **LIGHT\_PARAMS**: `8`

Defined in: [src/constant.ts:421](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L421)

本帧实际灯数（16B UBO：`count` + 3 个保留；ADR-0004 §5.3）。
片元循环用它提前 `break`，避免灯少时也付满 `MAX_LIGHTS` 次代价。

***

### LIGHTS\_IN

> **LIGHTS\_IN**: `0`

Defined in: [src/constant.ts:405](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L405)

***

### LIGHTS\_SHADOW

> **LIGHTS\_SHADOW**: `1`

Defined in: [src/constant.ts:406](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L406)

***

### SHADOW\_SAMPLER

> **SHADOW\_SAMPLER**: `2`

Defined in: [src/constant.ts:407](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L407)

***

### SHADOW\_TEXTURE

> **SHADOW\_TEXTURE**: `3`

Defined in: [src/constant.ts:408](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L408)
