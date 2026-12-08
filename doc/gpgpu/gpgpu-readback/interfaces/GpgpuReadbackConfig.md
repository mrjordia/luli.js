[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [gpgpu/gpgpu-readback](../README.md) / GpgpuReadbackConfig

# Interface: GpgpuReadbackConfig

Defined in: [src/gpgpu/gpgpu-readback.ts:23](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/gpgpu/gpgpu-readback.ts#L23)

GPGPU 回读配置。

## Properties

### mapper?

> `optional` **mapper?**: [`GpgpuReadbackMapper`](../type-aliases/GpgpuReadbackMapper.md)

Defined in: [src/gpgpu/gpgpu-readback.ts:28](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/gpgpu/gpgpu-readback.ts#L28)

映射实现覆盖（单测注入用）

***

### maxInFlight?

> `optional` **maxInFlight?**: `number`

Defined in: [src/gpgpu/gpgpu-readback.ts:26](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/gpgpu/gpgpu-readback.ts#L26)

在飞请求上限（背压）；默认 3

***

### name?

> `optional` **name?**: `string`

Defined in: [src/gpgpu/gpgpu-readback.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/gpgpu/gpgpu-readback.ts#L24)
