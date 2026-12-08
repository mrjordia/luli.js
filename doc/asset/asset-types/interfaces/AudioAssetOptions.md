[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [asset/asset-types](../README.md) / AudioAssetOptions

# Interface: AudioAssetOptions

Defined in: [src/asset/asset-types.ts:122](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/asset-types.ts#L122)

音频资产选项；Phase 6 实现。

## Properties

### crossOrigin?

> `optional` **crossOrigin?**: `string`

Defined in: [src/asset/asset-types.ts:128](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/asset-types.ts#L128)

***

### fallback?

> `optional` **fallback?**: `"reject"` \| `"silent"`

Defined in: [src/asset/asset-types.ts:130](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/asset-types.ts#L130)

加载失败策略，默认 'reject'

***

### loop?

> `optional` **loop?**: `boolean`

Defined in: [src/asset/asset-types.ts:126](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/asset-types.ts#L126)

***

### preload?

> `optional` **preload?**: `"none"` \| `"auto"` \| `"metadata"`

Defined in: [src/asset/asset-types.ts:125](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/asset-types.ts#L125)

***

### streaming?

> `optional` **streaming?**: `boolean`

Defined in: [src/asset/asset-types.ts:124](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/asset-types.ts#L124)

true 使用 HTMLAudioElement 流式播放；false 解码为 AudioBuffer，默认 false

***

### volume?

> `optional` **volume?**: `number`

Defined in: [src/asset/asset-types.ts:127](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/asset-types.ts#L127)
