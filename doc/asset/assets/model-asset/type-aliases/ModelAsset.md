[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [asset/assets/model-asset](../README.md) / ModelAsset

# Type Alias: ModelAsset

> **ModelAsset** = [`GltfAssetResource`](../../../formats/gltf/gltf-asset/classes/GltfAssetResource.md) & [`Asset`](../../../asset-types/interfaces/Asset.md)

Defined in: [src/asset/assets/model-asset.ts:10](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/assets/model-asset.ts#L10)

模型资产。
设计决策：复用 GltfAssetResource 作为资产对象，保持 GltfLoader 现有返回值兼容。
