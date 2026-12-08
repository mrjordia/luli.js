[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/clip-plane](../README.md) / ClipPlanePackResult

# Interface: ClipPlanePackResult

Defined in: [src/material/clip-plane.ts:64](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/material/clip-plane.ts#L64)

裁剪平面打包结果（实际写入的世界 / 本地空间平面数量）。

## Properties

### localCount

> **localCount**: `number`

Defined in: [src/material/clip-plane.ts:68](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/material/clip-plane.ts#L68)

实际写入的本地空间平面数（≤ [MAX\_LOCAL\_CLIP\_PLANES](../../../constant/variables/MAX_LOCAL_CLIP_PLANES.md)）

***

### worldCount

> **worldCount**: `number`

Defined in: [src/material/clip-plane.ts:66](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/material/clip-plane.ts#L66)

实际写入的世界空间平面数（≤ [MAX\_WORLD\_CLIP\_PLANES](../../../constant/variables/MAX_WORLD_CLIP_PLANES.md)）
