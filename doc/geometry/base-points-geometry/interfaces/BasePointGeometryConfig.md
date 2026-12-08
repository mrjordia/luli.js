[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [geometry/base-points-geometry](../README.md) / BasePointGeometryConfig

# Interface: BasePointGeometryConfig

Defined in: [src/geometry/base-points-geometry.ts:10](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/base-points-geometry.ts#L10)

点几何体配置。

## Extends

- [`AbstractGeometryConfig`](../../abstract-geometry/interfaces/AbstractGeometryConfig.md)

## Properties

### colors

> **colors**: `Float32Array`

Defined in: [src/geometry/base-points-geometry.ts:12](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/base-points-geometry.ts#L12)

***

### colorsColorSpace?

> `optional` **colorsColorSpace?**: [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/geometry/base-points-geometry.ts:14](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/base-points-geometry.ts#L14)

顶点颜色输入空间；默认 SRGB。

***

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

***

### positions

> **positions**: `Float32Array`

Defined in: [src/geometry/base-points-geometry.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/base-points-geometry.ts#L11)
