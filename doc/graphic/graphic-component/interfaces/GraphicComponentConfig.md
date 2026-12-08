[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/graphic-component](../README.md) / GraphicComponentConfig

# Interface: GraphicComponentConfig

Defined in: [src/graphic/graphic-component.ts:10](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L10)

图形组件基础配置（几何 / 材质 / 可见性 / 渲染顺序等）。

## Extends

- [`ComponentConfig`](../../../core/component/interfaces/ComponentConfig.md)

## Extended by

- [`BaseLineComponentConfig`](../../base-line-component/interfaces/BaseLineComponentConfig.md)
- [`BasePointsComponentConfig`](../../base-points-component/interfaces/BasePointsComponentConfig.md)
- [`InstancedMeshComponentConfig`](../../instanced-mesh-component/interfaces/InstancedMeshComponentConfig.md)
- [`LODMeshComponentConfig`](../../lod-mesh-component/interfaces/LODMeshComponentConfig.md)
- [`MeshComponentConfig`](../../mesh-component/interfaces/MeshComponentConfig.md)
- [`PointsComponentConfig`](../../points-component/interfaces/PointsComponentConfig.md)
- [`ParticleGraphicConfig`](../../../particle/particle-emitter-component/interfaces/ParticleGraphicConfig.md)
- [`ParticleGpuGraphicConfig`](../../../particle/particle-gpu-emitter-component/interfaces/ParticleGpuGraphicConfig.md)

## Properties

### castShadow

> **castShadow**: `boolean`

Defined in: [src/graphic/graphic-component.ts:14](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L14)

***

### name?

> `optional` **name?**: `string`

Defined in: [src/core/component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L11)

组件名称（可选，便于调试与日志）。

#### Inherited from

[`ComponentConfig`](../../../core/component/interfaces/ComponentConfig.md).[`name`](../../../core/component/interfaces/ComponentConfig.md#name)

***

### ownsGeometry?

> `optional` **ownsGeometry?**: `boolean`

Defined in: [src/graphic/graphic-component.ts:16](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L16)

是否由组件负责销毁 geometry（默认 false，共享资源由资产/调用方管理）

***

### ownsMaterial?

> `optional` **ownsMaterial?**: `boolean`

Defined in: [src/graphic/graphic-component.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L18)

是否由组件负责销毁 material（默认 false）

***

### passMaterials?

> `optional` **passMaterials?**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L27)

额外的绘制趟材质：同一几何体 / 同一世界变换再画 N 次。

典型用途：stencil 遮罩写入、X-ray 高亮、描边外壳、CSG 多趟。
每趟的绘制顺序由 `material.renderOrder` + 组件 `renderOrder` 决定
（排序首关键字 `sortOrder`，位于混合桶内）。
额外趟不参与阴影投射（阴影按组件采集一次）。

***

### receiveShadow

> **receiveShadow**: `boolean`

Defined in: [src/graphic/graphic-component.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L13)

***

### renderingGroupId

> **renderingGroupId**: `number`

Defined in: [src/graphic/graphic-component.ts:12](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L12)

***

### renderOrder

> **renderOrder**: `number`

Defined in: [src/graphic/graphic-component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L11)
