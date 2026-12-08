[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [asset/core/asset-key](../README.md) / normalizeAssetUrl

# Function: normalizeAssetUrl()

> **normalizeAssetUrl**(`url`, `baseUrl?`): `string`

Defined in: [src/asset/core/asset-key.ts:23](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/core/asset-key.ts#L23)

URL 归一化：解析为绝对地址并去掉 hash。
解析失败时原样返回，便于 data URI 或自定义协议。

## Parameters

### url

`string`

### baseUrl?

`string`

## Returns

`string`
