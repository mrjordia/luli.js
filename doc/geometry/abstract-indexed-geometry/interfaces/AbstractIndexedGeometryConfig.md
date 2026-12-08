[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [geometry/abstract-indexed-geometry](../README.md) / AbstractIndexedGeometryConfig

# Interface: AbstractIndexedGeometryConfig

Defined in: [src/geometry/abstract-indexed-geometry.ts:9](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-indexed-geometry.ts#L9)

索引几何体配置。

## Extends

- [`AbstractGeometryConfig`](../../abstract-geometry/interfaces/AbstractGeometryConfig.md)

## Extended by

- [`PointsGeometryConfig`](../../points-geometry/interfaces/PointsGeometryConfig.md)

## Properties

### deferWebGPUInit?

> `optional` **deferWebGPUInit?**: `boolean`

Defined in: [src/geometry/abstract-geometry.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L18)

是否延迟创建 GPU 顶点/索引缓冲。
批量资源导入时可先完成全部 CPU 数据准备，再统一调用 initWebGPUBuffers()。

#### Inherited from

[`AbstractGeometryConfig`](../../abstract-geometry/interfaces/AbstractGeometryConfig.md).[`deferWebGPUInit`](../../abstract-geometry/interfaces/AbstractGeometryConfig.md#deferwebgpuinit)

***

### name

> **name**: `string`

Defined in: [src/geometry/abstract-geometry.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L13)

#### Inherited from

[`AbstractGeometryConfig`](../../abstract-geometry/interfaces/AbstractGeometryConfig.md).[`name`](../../abstract-geometry/interfaces/AbstractGeometryConfig.md#name)
