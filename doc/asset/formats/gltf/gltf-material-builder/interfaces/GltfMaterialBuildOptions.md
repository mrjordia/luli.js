[**luli.js API文档**](../../../../../README.md)

***

[luli.js API文档](../../../../../modules.md) / [asset/formats/gltf/gltf-material-builder](../README.md) / GltfMaterialBuildOptions

# Interface: GltfMaterialBuildOptions

Defined in: [src/asset/formats/gltf/gltf-material-builder.ts:30](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/formats/gltf/gltf-material-builder.ts#L30)

glTF 材质构建选项。

## Properties

### alphaMaskFallback?

> `optional` **alphaMaskFallback?**: `"opaque"` \| `"blend"`

Defined in: [src/asset/formats/gltf/gltf-material-builder.ts:32](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/formats/gltf/gltf-material-builder.ts#L32)

alphaMode=MASK 的降级方式，默认 opaque

***

### useUnlitBasicMaterial?

> `optional` **useUnlitBasicMaterial?**: `boolean`

Defined in: [src/asset/formats/gltf/gltf-material-builder.ts:34](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/asset/formats/gltf/gltf-material-builder.ts#L34)

是否将 KHR_materials_unlit 映射为 MeshBasicMaterial，默认 true
