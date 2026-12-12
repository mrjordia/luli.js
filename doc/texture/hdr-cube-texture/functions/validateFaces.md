[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [texture/hdr-cube-texture](../README.md) / validateFaces

# Function: validateFaces()

> **validateFaces**(`options`): `void`

Defined in: [src/texture/hdr-cube-texture.ts:108](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/texture/hdr-cube-texture.ts#L108)

校验 mip / face / 数据长度是否自洽（提前暴露构建错误，而不是让 GPU 读越界）。

## Parameters

### options

[`HdrCubeTextureOptions`](../interfaces/HdrCubeTextureOptions.md)

## Returns

`void`
