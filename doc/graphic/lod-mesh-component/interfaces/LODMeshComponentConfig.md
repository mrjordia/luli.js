[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/lod-mesh-component](../README.md) / LODMeshComponentConfig

# Interface: LODMeshComponentConfig

Defined in: [src/graphic/lod-mesh-component.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L25)

LOD 网格组件配置。

## Extends

- [`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md)

## Properties

### castShadow

> **castShadow**: `boolean`

Defined in: [src/graphic/graphic-component.ts:14](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L14)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`castShadow`](../../graphic-component/interfaces/GraphicComponentConfig.md#castshadow)

***

### hysteresis?

> `optional` **hysteresis?**: `number`

Defined in: [src/graphic/lod-mesh-component.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L33)

滞回系数（0 ~ 0.9，默认 0.1）。

切档需要跨越 `maxDistance × (1 ± hysteresis)` 的滞回带：
相机在阈值附近微动时**不会**每帧切级（切级 = 换几何 + 换材质 = 换管线）。

***

### levels

> **levels**: readonly [`LODLevel`](LODLevel.md)[]

Defined in: [src/graphic/lod-mesh-component.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L26)

***

### name?

> `optional` **name?**: `string`

Defined in: [src/core/component.ts:11](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L11)

组件名称（可选，便于调试与日志）。

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`name`](../../graphic-component/interfaces/GraphicComponentConfig.md#name)

***

### onLevelChanged?

> `optional` **onLevelChanged?**: (`level`) => `void`

Defined in: [src/graphic/lod-mesh-component.ts:35](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L35)

级别变化回调（用于动画节流等）；同一级别不会重复触发

#### Parameters

##### level

`number`

#### Returns

`void`

***

### ownsGeometry?

> `optional` **ownsGeometry?**: `boolean`

Defined in: [src/graphic/graphic-component.ts:16](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L16)

是否由组件负责销毁 geometry（默认 false，共享资源由资产/调用方管理）

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`ownsGeometry`](../../graphic-component/interfaces/GraphicComponentConfig.md#ownsgeometry)

***

### ownsMaterial?

> `optional` **ownsMaterial?**: `boolean`

Defined in: [src/graphic/graphic-component.ts:18](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L18)

是否由组件负责销毁 material（默认 false）

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`ownsMaterial`](../../graphic-component/interfaces/GraphicComponentConfig.md#ownsmaterial)

***

### passMaterials?

> `optional` **passMaterials?**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:34](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L34)

额外的绘制趟材质：同一几何体 / 同一世界变换再画 N 次。

典型用途：stencil 遮罩写入、X-ray 高亮、描边外壳、CSG 多趟。
每趟的绘制顺序由 `material.renderOrder` + 组件 `renderOrder` 决定
（排序首关键字 `sortOrder`，位于混合桶内）。
额外趟不参与阴影投射（阴影按组件采集一次）。

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`passMaterials`](../../graphic-component/interfaces/GraphicComponentConfig.md#passmaterials)

***

### pickable?

> `optional` **pickable?**: `boolean`

Defined in: [src/graphic/graphic-component.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L25)

是否参与射线 / 交互查询（默认 `true`）。

与 `visible` / `enabled` 正交：关掉它不影响渲染与剔除，
只让该组件"看得见但点不到"（gizmo、辅助线、背景板等）。

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`pickable`](../../graphic-component/interfaces/GraphicComponentConfig.md#pickable)

***

### receiveShadow

> **receiveShadow**: `boolean`

Defined in: [src/graphic/graphic-component.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L13)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`receiveShadow`](../../graphic-component/interfaces/GraphicComponentConfig.md#receiveshadow)

***

### renderingGroupId

> **renderingGroupId**: `number`

Defined in: [src/graphic/graphic-component.ts:12](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L12)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`renderingGroupId`](../../graphic-component/interfaces/GraphicComponentConfig.md#renderinggroupid)

***

### renderOrder

> **renderOrder**: `number`

Defined in: [src/graphic/graphic-component.ts:11](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L11)

#### Inherited from

[`GraphicComponentConfig`](../../graphic-component/interfaces/GraphicComponentConfig.md).[`renderOrder`](../../graphic-component/interfaces/GraphicComponentConfig.md#renderorder)
