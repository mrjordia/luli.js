[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/pipeline-manager](../README.md) / resolveColorWriteMask

# Function: resolveColorWriteMask()

> **resolveColorWriteMask**(`material`): `number`

Defined in: [src/core/render/pipeline-manager.ts:41](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/pipeline-manager.ts#L41)

颜色写掩码：`colorWrite = false` 时输出 writeMask 0（只写深度/模板）。
纯函数暴露给单测，避免构造模拟 GPU 管线。

## Parameters

### material

[`AbstractMaterial`](../../../../material/abstract-material/classes/AbstractMaterial.md)

## Returns

`number`
