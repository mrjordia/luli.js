[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [texture/image-source](../README.md) / decodeImageBitmapFromBytes

# Function: decodeImageBitmapFromBytes()

> **decodeImageBitmapFromBytes**(`data`, `mimeType`): `Promise`\<`ImageBitmap`\>

Defined in: [src/texture/image-source.ts:36](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/texture/image-source.ts#L36)

从字节创建 ImageBitmap；字节会被复制，避免引用调用方缓冲区。

## Parameters

### data

`Uint8Array`

### mimeType

`string` \| `null`

## Returns

`Promise`\<`ImageBitmap`\>
