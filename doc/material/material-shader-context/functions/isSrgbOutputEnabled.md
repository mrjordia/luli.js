[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/material-shader-context](../README.md) / isSrgbOutputEnabled

# Function: isSrgbOutputEnabled()

> **isSrgbOutputEnabled**(`context?`): `boolean`

Defined in: [src/material/material-shader-context.ts:43](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/material/material-shader-context.ts#L43)

判断当前上下文是否需要由材质做最终 sRGB 编码（LDR 且直接输出到 Canvas）。

## Parameters

### context?

[`MaterialShaderContext`](../interfaces/MaterialShaderContext.md)

材质着色器上下文（可选）

## Returns

`boolean`

需要材质编码返回 `true`
