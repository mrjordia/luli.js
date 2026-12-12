[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/base-line-material](../README.md) / BaseLineMaterialConfig

# Interface: BaseLineMaterialConfig

Defined in: [src/material/base-line-material.ts:12](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/base-line-material.ts#L12)

线材质配置。

## Extends

- [`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md)

## Properties

### albedoColor

> **albedoColor**: [`Color3`](../../../math/color3/classes/Color3.md)

Defined in: [src/material/abstract-material.ts:23](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L23)

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`albedoColor`](../../abstract-material/interfaces/AbstractMaterialConfig.md#albedocolor)

***

### albedoColorSpace?

> `optional` **albedoColorSpace?**: [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/material/abstract-material.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L25)

albedoColor 的颜色空间；默认 SRGB（glTF baseColorFactor 请显式传 LINEAR_SRGB）。

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`albedoColorSpace`](../../abstract-material/interfaces/AbstractMaterialConfig.md#albedocolorspace)

***

### blendMode?

> `optional` **blendMode?**: [`BLEND_MODE`](../../../constant/enumerations/BLEND_MODE.md)

Defined in: [src/material/abstract-material.ts:31](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L31)

混合模式（默认 ALPHA），仅在 transparent = true 时生效

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`blendMode`](../../abstract-material/interfaces/AbstractMaterialConfig.md#blendmode)

***

### colorWrite?

> `optional` **colorWrite?**: `boolean`

Defined in: [src/material/abstract-material.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L33)

是否写入颜色（默认 true）；false 用于模板遮罩/封口 mask 趟

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`colorWrite`](../../abstract-material/interfaces/AbstractMaterialConfig.md#colorwrite)

***

### depthCompare?

> `optional` **depthCompare?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`DEPTH_COMPARE_MODE`](../../../constant/enumerations/DEPTH_COMPARE_MODE.md)\>

Defined in: [src/material/abstract-material.ts:35](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L35)

深度比较覆盖；null/省略表示沿用视口配置

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`depthCompare`](../../abstract-material/interfaces/AbstractMaterialConfig.md#depthcompare)

***

### depthWriteEnabled?

> `optional` **depthWriteEnabled?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`boolean`\>

Defined in: [src/material/abstract-material.ts:29](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L29)

深度写覆盖；null/省略表示沿用视口配置

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`depthWriteEnabled`](../../abstract-material/interfaces/AbstractMaterialConfig.md#depthwriteenabled)

***

### drawMode

> **drawMode**: [`LINE_LIST`](../../../constant/enumerations/TOPOLOGY.md#line_list) \| [`LINE_STRIP`](../../../constant/enumerations/TOPOLOGY.md#line_strip)

Defined in: [src/material/base-line-material.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/base-line-material.ts#L13)

***

### name

> **name**: `string`

Defined in: [src/material/abstract-material.ts:22](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L22)

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`name`](../../abstract-material/interfaces/AbstractMaterialConfig.md#name)

***

### opacity

> **opacity**: `number`

Defined in: [src/material/abstract-material.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L26)

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`opacity`](../../abstract-material/interfaces/AbstractMaterialConfig.md#opacity)

***

### stencilMode?

> `optional` **stencilMode?**: [`STENCIL_PASS_MODE`](../../../constant/enumerations/STENCIL_PASS_MODE.md)

Defined in: [src/material/abstract-material.ts:37](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L37)

语义化模板模式（默认 NONE）

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`stencilMode`](../../abstract-material/interfaces/AbstractMaterialConfig.md#stencilmode)

***

### stencilReference?

> `optional` **stencilReference?**: `number`

Defined in: [src/material/abstract-material.ts:39](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L39)

动态模板参考值（0-255，默认 1），不改变管线

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`stencilReference`](../../abstract-material/interfaces/AbstractMaterialConfig.md#stencilreference)

***

### transparent

> **transparent**: `boolean`

Defined in: [src/material/abstract-material.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L27)

#### Inherited from

[`AbstractMaterialConfig`](../../abstract-material/interfaces/AbstractMaterialConfig.md).[`transparent`](../../abstract-material/interfaces/AbstractMaterialConfig.md#transparent)
