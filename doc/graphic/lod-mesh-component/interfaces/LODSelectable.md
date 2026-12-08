[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/lod-mesh-component](../README.md) / LODSelectable

# Interface: LODSelectable

Defined in: [src/graphic/lod-mesh-component.ts:44](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/lod-mesh-component.ts#L44)

`RenderSystem` 识别的 LOD 协议。

用结构类型判定（`typeof comp.selectLOD === 'function'`），不强制组件继承，
避免 `core/system` 与具体组件实现产生强耦合。

## Methods

### selectLOD()

> **selectLOD**(`viewZ`): `void`

Defined in: [src/graphic/lod-mesh-component.ts:45](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/lod-mesh-component.ts#L45)

#### Parameters

##### viewZ

`number`

#### Returns

`void`
