[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/lod-mesh-component](../README.md) / LODLevel

# Interface: LODLevel

Defined in: [src/graphic/lod-mesh-component.ts:14](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/lod-mesh-component.ts#L14)

一个 LOD 级别：当前级别下使用的几何体与材质

## Properties

### geometry

> **geometry**: [`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

Defined in: [src/graphic/lod-mesh-component.ts:15](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/lod-mesh-component.ts#L15)

***

### material

> **material**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/graphic/lod-mesh-component.ts:16](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/lod-mesh-component.ts#L16)

***

### maxDistance

> **maxDistance**: `number`

Defined in: [src/graphic/lod-mesh-component.ts:21](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/lod-mesh-component.ts#L21)

距离上界（视图空间 Z 的**正值**，单位与世界坐标一致）。
必须严格递增；**最后一档必须为 `Infinity`**（否则超远距离无处可去）。
