[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [particle/particle-material](../README.md) / ParticleMaterialConfig

# Interface: ParticleMaterialConfig

Defined in: [src/particle/particle-material.ts:9](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-material.ts#L9)

粒子材质配置。

## Extends

- [`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md)

## Properties

### albedoColor

> **albedoColor**: [`Color3`](../../../math/color3/classes/Color3.md)

Defined in: [src/material/abstract-material.ts:23](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L23)

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`albedoColor`](../../../material/points-material/interfaces/PointsMaterialConfig.md#albedocolor)

***

### albedoColorSpace?

> `optional` **albedoColorSpace?**: [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/material/abstract-material.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L25)

albedoColor 的颜色空间；默认 SRGB（glTF baseColorFactor 请显式传 LINEAR_SRGB）。

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`albedoColorSpace`](../../../material/points-material/interfaces/PointsMaterialConfig.md#albedocolorspace)

***

### albedoTexture

> **albedoTexture**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/points-material.ts:19](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L19)

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`albedoTexture`](../../../material/points-material/interfaces/PointsMaterialConfig.md#albedotexture)

***

### blendMode?

> `optional` **blendMode?**: [`BLEND_MODE`](../../../constant/enumerations/BLEND_MODE.md)

Defined in: [src/material/abstract-material.ts:31](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L31)

混合模式（默认 ALPHA），仅在 transparent = true 时生效

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`blendMode`](../../../material/points-material/interfaces/PointsMaterialConfig.md#blendmode)

***

### colorWrite?

> `optional` **colorWrite?**: `boolean`

Defined in: [src/material/abstract-material.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L33)

是否写入颜色（默认 true）；false 用于模板遮罩/封口 mask 趟

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`colorWrite`](../../../material/points-material/interfaces/PointsMaterialConfig.md#colorwrite)

***

### depthCompare?

> `optional` **depthCompare?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`DEPTH_COMPARE_MODE`](../../../constant/enumerations/DEPTH_COMPARE_MODE.md)\>

Defined in: [src/material/abstract-material.ts:35](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L35)

深度比较覆盖；null/省略表示沿用视口配置

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`depthCompare`](../../../material/points-material/interfaces/PointsMaterialConfig.md#depthcompare)

***

### depthWriteEnabled?

> `optional` **depthWriteEnabled?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`boolean`\>

Defined in: [src/material/abstract-material.ts:29](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L29)

深度写覆盖；null/省略表示沿用视口配置

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`depthWriteEnabled`](../../../material/points-material/interfaces/PointsMaterialConfig.md#depthwriteenabled)

***

### name

> **name**: `string`

Defined in: [src/material/abstract-material.ts:22](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L22)

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`name`](../../../material/points-material/interfaces/PointsMaterialConfig.md#name)

***

### opacity

> **opacity**: `number`

Defined in: [src/material/abstract-material.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L26)

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`opacity`](../../../material/points-material/interfaces/PointsMaterialConfig.md#opacity)

***

### pointSize

> **pointSize**: `number`

Defined in: [src/material/points-material.ts:17](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L17)

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`pointSize`](../../../material/points-material/interfaces/PointsMaterialConfig.md#pointsize)

***

### rotationEnabled?

> `optional` **rotationEnabled?**: `boolean`

Defined in: [src/particle/particle-material.ts:11](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-material.ts#L11)

是否启用逐粒子旋转（决定 USE_ROTATION，并进入管线特征签名）

***

### sizeMode

> **sizeMode**: [`POINT_SIZE_MODE`](../../../constant/enumerations/POINT_SIZE_MODE.md)

Defined in: [src/material/points-material.ts:18](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L18)

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`sizeMode`](../../../material/points-material/interfaces/PointsMaterialConfig.md#sizemode)

***

### stencilMode?

> `optional` **stencilMode?**: [`STENCIL_PASS_MODE`](../../../constant/enumerations/STENCIL_PASS_MODE.md)

Defined in: [src/material/abstract-material.ts:37](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L37)

语义化模板模式（默认 NONE）

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`stencilMode`](../../../material/points-material/interfaces/PointsMaterialConfig.md#stencilmode)

***

### stencilReference?

> `optional` **stencilReference?**: `number`

Defined in: [src/material/abstract-material.ts:39](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L39)

动态模板参考值（0-255，默认 1），不改变管线

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`stencilReference`](../../../material/points-material/interfaces/PointsMaterialConfig.md#stencilreference)

***

### transparent

> **transparent**: `boolean`

Defined in: [src/material/abstract-material.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L27)

#### Inherited from

[`PointsMaterialConfig`](../../../material/points-material/interfaces/PointsMaterialConfig.md).[`transparent`](../../../material/points-material/interfaces/PointsMaterialConfig.md#transparent)

***

### worldSpace?

> `optional` **worldSpace?**: `boolean`

Defined in: [src/particle/particle-material.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-material.ts#L13)

粒子位置是否已是世界空间（决定 USE_WORLD_SPACE，并进入管线特征签名）
