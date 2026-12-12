[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [geometry/abstract-geometry](../README.md) / AbstractGeometryConfig

# Interface: AbstractGeometryConfig

Defined in: [src/geometry/abstract-geometry.ts:12](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L12)

几何体基础配置。

## Extended by

- [`AbstractIndexedGeometryConfig`](../../abstract-indexed-geometry/interfaces/AbstractIndexedGeometryConfig.md)
- [`AbstractMeshGeometryConfig`](../../abstract-mesh-geometry/interfaces/AbstractMeshGeometryConfig.md)
- [`BaseLineGeometryConfig`](../../base-line-geometry/interfaces/BaseLineGeometryConfig.md)
- [`BasePointGeometryConfig`](../../base-points-geometry/interfaces/BasePointGeometryConfig.md)

## Properties

### deferWebGPUInit?

> `optional` **deferWebGPUInit?**: `boolean`

Defined in: [src/geometry/abstract-geometry.ts:18](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L18)

是否延迟创建 GPU 顶点/索引缓冲。
批量资源导入时可先完成全部 CPU 数据准备，再统一调用 initWebGPUBuffers()。

***

### name

> **name**: `string`

Defined in: [src/geometry/abstract-geometry.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L13)
