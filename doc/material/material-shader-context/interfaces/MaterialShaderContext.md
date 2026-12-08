[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/material-shader-context](../README.md) / MaterialShaderContext

# Interface: MaterialShaderContext

Defined in: [src/material/material-shader-context.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/material/material-shader-context.ts#L11)

只包含会影响 shader define 的颜色管理状态；不进入材质 UBO。

## Properties

### colorManagement

> **colorManagement**: [`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

Defined in: [src/material/material-shader-context.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/material/material-shader-context.ts#L13)

已解析的颜色管理配置。

***

### encodeOutput

> **encodeOutput**: `boolean`

Defined in: [src/material/material-shader-context.ts:15](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/material/material-shader-context.ts#L15)

是否由材质直接编码到 Canvas（LDR_SRGB 且无 RenderTarget/后处理）。
