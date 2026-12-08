[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/pipeline-manager](../README.md) / PipelineManager

# Class: PipelineManager

Defined in: [src/core/render/pipeline-manager.ts:72](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/pipeline-manager.ts#L72)

管线管理器：按描述符缓存并按需创建 `GPURenderPipeline` / `GPUComputePipeline`。

## Constructors

### Constructor

> **new PipelineManager**(): `PipelineManager`

#### Returns

`PipelineManager`

## Methods

### destroy()

> **destroy**(): `void`

Defined in: [src/core/render/pipeline-manager.ts:209](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/pipeline-manager.ts#L209)

#### Returns

`void`

***

### getOrCreate()

> **getOrCreate**(`geometry`, `material`, `format`, `sampleCount`, `depthOpts`, `cameraLayout`, `lightLayout`, `objectLayout`, `shaderContext?`): `GPURenderPipeline` \| `null`

Defined in: [src/core/render/pipeline-manager.ts:92](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/pipeline-manager.ts#L92)

#### Parameters

##### geometry

[`RenderableGeometry`](../../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

##### material

[`AbstractMaterial`](../../../../material/abstract-material/classes/AbstractMaterial.md)

##### format

`GPUTextureFormat`

##### sampleCount

`number`

##### depthOpts

[`ViewportDepthOptions`](../../../viewport/interfaces/ViewportDepthOptions.md)

##### cameraLayout

`GPUBindGroupLayout`

##### lightLayout

`GPUBindGroupLayout`

##### objectLayout

`GPUBindGroupLayout`

##### shaderContext?

[`MaterialShaderContext`](../../../../material/material-shader-context/interfaces/MaterialShaderContext.md) = `DEFAULT_MATERIAL_SHADER_CONTEXT`

#### Returns

`GPURenderPipeline` \| `null`

***

### invalidateMaterial()

> **invalidateMaterial**(`materialId`): `void`

Defined in: [src/core/render/pipeline-manager.ts:199](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/pipeline-manager.ts#L199)

显式失效某个材质相关的管线（材质特征签名变化但 key 无法覆盖时使用）。
会同时释放对应的管线资源，避免泄漏。

#### Parameters

##### materialId

`string`

#### Returns

`void`
