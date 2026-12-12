[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/abstract-material](../README.md) / AbstractMaterialConfig

# Interface: AbstractMaterialConfig

Defined in: [src/material/abstract-material.ts:21](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L21)

材质基础配置（颜色 / 不透明度 / 混合 / 深度 / 模板等公共项）。

## Extended by

- [`AbstractMeshMaterialConfig`](../../abstract-mesh-material/interfaces/AbstractMeshMaterialConfig.md)
- [`BaseLineMaterialConfig`](../../base-line-material/interfaces/BaseLineMaterialConfig.md)
- [`BasePointsMaterialConfig`](../../base-points-material/interfaces/BasePointsMaterialConfig.md)
- [`PointsMaterialConfig`](../../points-material/interfaces/PointsMaterialConfig.md)

## Properties

### albedoColor

> **albedoColor**: [`Color3`](../../../math/color3/classes/Color3.md)

Defined in: [src/material/abstract-material.ts:23](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L23)

***

### albedoColorSpace?

> `optional` **albedoColorSpace?**: [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/material/abstract-material.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L25)

albedoColor 的颜色空间；默认 SRGB（glTF baseColorFactor 请显式传 LINEAR_SRGB）。

***

### blendMode?

> `optional` **blendMode?**: [`BLEND_MODE`](../../../constant/enumerations/BLEND_MODE.md)

Defined in: [src/material/abstract-material.ts:31](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L31)

混合模式（默认 ALPHA），仅在 transparent = true 时生效

***

### colorWrite?

> `optional` **colorWrite?**: `boolean`

Defined in: [src/material/abstract-material.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L33)

是否写入颜色（默认 true）；false 用于模板遮罩/封口 mask 趟

***

### depthCompare?

> `optional` **depthCompare?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`DEPTH_COMPARE_MODE`](../../../constant/enumerations/DEPTH_COMPARE_MODE.md)\>

Defined in: [src/material/abstract-material.ts:35](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L35)

深度比较覆盖；null/省略表示沿用视口配置

***

### depthWriteEnabled?

> `optional` **depthWriteEnabled?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`boolean`\>

Defined in: [src/material/abstract-material.ts:29](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L29)

深度写覆盖；null/省略表示沿用视口配置

***

### name

> **name**: `string`

Defined in: [src/material/abstract-material.ts:22](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L22)

***

### opacity

> **opacity**: `number`

Defined in: [src/material/abstract-material.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L26)

***

### stencilMode?

> `optional` **stencilMode?**: [`STENCIL_PASS_MODE`](../../../constant/enumerations/STENCIL_PASS_MODE.md)

Defined in: [src/material/abstract-material.ts:37](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L37)

语义化模板模式（默认 NONE）

***

### stencilReference?

> `optional` **stencilReference?**: `number`

Defined in: [src/material/abstract-material.ts:39](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L39)

动态模板参考值（0-255，默认 1），不改变管线

***

### transparent

> **transparent**: `boolean`

Defined in: [src/material/abstract-material.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L27)
