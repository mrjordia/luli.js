[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [geometry/sphere-geometry](../README.md) / SphereGeometryConfig

# Interface: SphereGeometryConfig

Defined in: [src/geometry/sphere-geometry.ts:8](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L8)

球几何体配置。

## Extends

- [`AbstractMeshGeometryConfig`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md)

## Properties

### colors?

> `optional` **colors?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`Float32Array`\<`ArrayBufferLike`\>\>

Defined in: [src/geometry/abstract-mesh-geometry.ts:19](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-mesh-geometry.ts#L19)

每顶点颜色（可选，长度必须为 顶点数 × 4，RGBA 线性空间）。
仅作为初始数据来源；glTF 构建器会在 `generateMeshData()` 中直接写入 `_colors`，
此时构造函数传入的值不生效（数据优先）。

#### Inherited from

[`AbstractMeshGeometryConfig`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md).[`colors`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md#colors)

***

### deferWebGPUInit?

> `optional` **deferWebGPUInit?**: `boolean`

Defined in: [src/geometry/abstract-geometry.ts:18](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L18)

是否延迟创建 GPU 顶点/索引缓冲。
批量资源导入时可先完成全部 CPU 数据准备，再统一调用 initWebGPUBuffers()。

#### Inherited from

[`AbstractMeshGeometryConfig`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md).[`deferWebGPUInit`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md#deferwebgpuinit)

***

### generateTangents

> **generateTangents**: `boolean`

Defined in: [src/geometry/abstract-mesh-geometry.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-mesh-geometry.ts#L13)

#### Inherited from

[`AbstractMeshGeometryConfig`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md).[`generateTangents`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md#generatetangents)

***

### heightSegments

> **heightSegments**: `number`

Defined in: [src/geometry/sphere-geometry.ts:11](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L11)

***

### name

> **name**: `string`

Defined in: [src/geometry/abstract-geometry.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L13)

#### Inherited from

[`AbstractMeshGeometryConfig`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md).[`name`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md#name)

***

### phiLength

> **phiLength**: `number`

Defined in: [src/geometry/sphere-geometry.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L13)

***

### phiStart

> **phiStart**: `number`

Defined in: [src/geometry/sphere-geometry.ts:12](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L12)

***

### radius

> **radius**: `number`

Defined in: [src/geometry/sphere-geometry.ts:9](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L9)

***

### thetaLength

> **thetaLength**: `number`

Defined in: [src/geometry/sphere-geometry.ts:15](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L15)

***

### thetaStart

> **thetaStart**: `number`

Defined in: [src/geometry/sphere-geometry.ts:14](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L14)

***

### widthSegments

> **widthSegments**: `number`

Defined in: [src/geometry/sphere-geometry.ts:10](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/sphere-geometry.ts#L10)
