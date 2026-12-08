[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/instanced-mesh-component](../README.md) / InstancedMeshComponentConfig

# Interface: InstancedMeshComponentConfig

Defined in: [src/graphic/instanced-mesh-component.ts:16](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/instanced-mesh-component.ts#L16)

实例化网格组件配置。

## Extends

- [`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md)

## Extended by

- [`ParticleMeshGraphicConfig`](../../../particle/particle-mesh-emitter-component/interfaces/ParticleMeshGraphicConfig.md)

## Properties

### autoFlush?

> `optional` **autoFlush?**: `boolean`

Defined in: [src/graphic/instanced-mesh-component.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/instanced-mesh-component.ts#L24)

读取 renderable 时自动提交实例缓冲脏区，默认 true

***

### capacity?

> `optional` **capacity?**: `number`

Defined in: [src/graphic/instanced-mesh-component.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/instanced-mesh-component.ts#L18)

初始实例容量（按 2 倍自动增长），默认 64

***

### castShadow

> **castShadow**: `boolean`

Defined in: [src/graphic/graphic-component.ts:14](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L14)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`castShadow`](../../graphic-component/interfaces/GraphicComponentConfig.md#castshadow)

***

### colorSpace?

> `optional` **colorSpace?**: [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/graphic/instanced-mesh-component.ts:22](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/instanced-mesh-component.ts#L22)

每实例颜色输入空间；默认 SRGB。

***

### name?

> `optional` **name?**: `string`

Defined in: [src/core/component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L11)

组件名称（可选，便于调试与日志）。

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`name`](../../graphic-component/interfaces/GraphicComponentConfig.md#name)

***

### ownsGeometry?

> `optional` **ownsGeometry?**: `boolean`

Defined in: [src/graphic/graphic-component.ts:16](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L16)

是否由组件负责销毁 geometry（默认 false，共享资源由资产/调用方管理）

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`ownsGeometry`](../../graphic-component/interfaces/GraphicComponentConfig.md#ownsgeometry)

***

### ownsMaterial?

> `optional` **ownsMaterial?**: `boolean`

Defined in: [src/graphic/graphic-component.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L18)

是否由组件负责销毁 material（默认 false）

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`ownsMaterial`](../../graphic-component/interfaces/GraphicComponentConfig.md#ownsmaterial)

***

### passMaterials?

> `optional` **passMaterials?**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L27)

额外的绘制趟材质：同一几何体 / 同一世界变换再画 N 次。

典型用途：stencil 遮罩写入、X-ray 高亮、描边外壳、CSG 多趟。
每趟的绘制顺序由 `material.renderOrder` + 组件 `renderOrder` 决定
（排序首关键字 `sortOrder`，位于混合桶内）。
额外趟不参与阴影投射（阴影按组件采集一次）。

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`passMaterials`](../../graphic-component/interfaces/GraphicComponentConfig.md#passmaterials)

***

### receiveShadow

> **receiveShadow**: `boolean`

Defined in: [src/graphic/graphic-component.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L13)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`receiveShadow`](../../graphic-component/interfaces/GraphicComponentConfig.md#receiveshadow)

***

### renderingGroupId

> **renderingGroupId**: `number`

Defined in: [src/graphic/graphic-component.ts:12](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L12)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`renderingGroupId`](../../graphic-component/interfaces/GraphicComponentConfig.md#renderinggroupid)

***

### renderOrder

> **renderOrder**: `number`

Defined in: [src/graphic/graphic-component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/graphic-component.ts#L11)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`renderOrder`](../../graphic-component/interfaces/GraphicComponentConfig.md#renderorder)

***

### withColor?

> `optional` **withColor?**: `boolean`

Defined in: [src/graphic/instanced-mesh-component.ts:20](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/graphic/instanced-mesh-component.ts#L20)

是否启用每实例颜色（决定实例布局 stride 与 USE_INSTANCE_COLOR），构造后不可更改
