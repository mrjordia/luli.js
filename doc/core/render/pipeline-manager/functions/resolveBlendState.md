[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/pipeline-manager](../README.md) / resolveBlendState

# Function: resolveBlendState()

> **resolveBlendState**(`mode`): `GPUBlendState`

Defined in: [src/core/render/pipeline-manager.ts:17](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/render/pipeline-manager.ts#L17)

材质混合模式 → WebGPU blend state。
纯函数暴露给单测，避免为验证混合因子而构造模拟 GPU 管线。

## Parameters

### mode

[`BLEND_MODE`](../../../../constant/enumerations/BLEND_MODE.md)

## Returns

`GPUBlendState`
