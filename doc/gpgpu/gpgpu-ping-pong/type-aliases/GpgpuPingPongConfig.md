[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [gpgpu/gpgpu-ping-pong](../README.md) / GpgpuPingPongConfig

# Type Alias: GpgpuPingPongConfig

> **GpgpuPingPongConfig** = `Omit`\<[`GpgpuBufferConfig`](../../gpgpu-buffer/interfaces/GpgpuBufferConfig.md), `"data"`\>

Defined in: [src/gpgpu/gpgpu-ping-pong.ts:8](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/gpgpu/gpgpu-ping-pong.ts#L8)

Ping-Pong 配置（不接收初始数据；初始状态请写入 `write` 或 `read` 侧）。
