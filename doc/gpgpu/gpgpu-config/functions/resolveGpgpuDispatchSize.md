[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [gpgpu/gpgpu-config](../README.md) / resolveGpgpuDispatchSize

# Function: resolveGpgpuDispatchSize()

> **resolveGpgpuDispatchSize**(`size`): `Required`\<[`GpgpuDispatchSize`](../interfaces/GpgpuDispatchSize.md)\>

Defined in: [src/gpgpu/gpgpu-config.ts:69](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/gpgpu/gpgpu-config.ts#L69)

归一化固定 dispatch 规模：缺省 y / z 视为 1（与 WebGPU 默认参数一致）

## Parameters

### size

[`GpgpuDispatchSize`](../interfaces/GpgpuDispatchSize.md)

## Returns

`Required`\<[`GpgpuDispatchSize`](../interfaces/GpgpuDispatchSize.md)\>
