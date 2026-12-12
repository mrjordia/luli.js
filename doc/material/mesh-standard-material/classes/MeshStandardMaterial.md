[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/mesh-standard-material](../README.md) / MeshStandardMaterial

# Class: MeshStandardMaterial

Defined in: [src/material/mesh-standard-material.ts:56](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L56)

标准 PBR 材质（metalness-roughness）。

## Remarks

支持法线 / AO / 金属粗糙度等贴图；开启 `useEnvironment` 后走 IBL：
镜面用 split-sum（预过滤 cube × BRDF LUT），漫反射用 SH9（需 `scene.config.environment`）。

## Extends

- [`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md)

## Constructors

### Constructor

> **new MeshStandardMaterial**(`config?`): `MeshStandardMaterial`

Defined in: [src/material/mesh-standard-material.ts:87](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L87)

#### Parameters

##### config?

`Partial`\<[`MeshStandardMaterialConfig`](../interfaces/MeshStandardMaterialConfig.md)\> = `{}`

#### Returns

`MeshStandardMaterial`

#### Overrides

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`constructor`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#constructor)

## Properties

### \_bindGroup

> **\_bindGroup**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`GPUBindGroup`\> = `null`

Defined in: [src/material/abstract-material.ts:60](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L60)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`_bindGroup`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#_bindgroup)

***

### blend

> **blend**: `boolean` = `true`

Defined in: [src/material/abstract-material.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L57)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`blend`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#blend)

***

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/material/abstract-material.ts:56](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L56)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`enabled`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#enabled)

***

### id

> `readonly` **id**: `string`

Defined in: [src/material/abstract-material.ts:55](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L55)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`id`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#id)

***

### name

> `readonly` **name**: `string`

Defined in: [src/material/abstract-material.ts:54](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L54)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`name`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#name)

***

### renderOrder

> **renderOrder**: `number` = `0`

Defined in: [src/material/abstract-material.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L58)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`renderOrder`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#renderorder)

***

### BINDING\_SAMPLER

> `readonly` `static` **BINDING\_SAMPLER**: `1` = `1`

Defined in: [src/material/abstract-material.ts:93](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L93)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`BINDING_SAMPLER`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#binding_sampler)

***

### BINDING\_SAMPLER\_KEY

> `readonly` `static` **BINDING\_SAMPLER\_KEY**: `"bindingMaterialSampler"` = `'bindingMaterialSampler'`

Defined in: [src/material/abstract-material.ts:94](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L94)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`BINDING_SAMPLER_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#binding_sampler_key)

***

### BINDING\_TEXTURE\_ALBEDO

> `readonly` `static` **BINDING\_TEXTURE\_ALBEDO**: `2` = `2`

Defined in: [src/material/abstract-mesh-material.ts:74](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L74)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`BINDING_TEXTURE_ALBEDO`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#binding_texture_albedo)

***

### BINDING\_TEXTURE\_ALBEDO\_KEY

> `readonly` `static` **BINDING\_TEXTURE\_ALBEDO\_KEY**: `"bindingMaterialTextureAlbedo"` = `'bindingMaterialTextureAlbedo'`

Defined in: [src/material/abstract-mesh-material.ts:75](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L75)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`BINDING_TEXTURE_ALBEDO_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#binding_texture_albedo_key)

***

### BINDING\_TEXTURE\_AO

> `readonly` `static` **BINDING\_TEXTURE\_AO**: `5` = `5`

Defined in: [src/material/mesh-standard-material.ts:79](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L79)

***

### BINDING\_TEXTURE\_AO\_KEY

> `readonly` `static` **BINDING\_TEXTURE\_AO\_KEY**: `"bindingMaterialTextureAO"` = `'bindingMaterialTextureAO'`

Defined in: [src/material/mesh-standard-material.ts:80](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L80)

***

### BINDING\_TEXTURE\_LIGHTMAP

> `readonly` `static` **BINDING\_TEXTURE\_LIGHTMAP**: `7` = `7`

Defined in: [src/material/mesh-standard-material.ts:84](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L84)

***

### BINDING\_TEXTURE\_LIGHTMAP\_KEY

> `readonly` `static` **BINDING\_TEXTURE\_LIGHTMAP\_KEY**: `"bindingMaterialTextureLightmap"` = `'bindingMaterialTextureLightmap'`

Defined in: [src/material/mesh-standard-material.ts:85](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L85)

***

### BINDING\_TEXTURE\_METALLIC\_ROUGHNESS

> `readonly` `static` **BINDING\_TEXTURE\_METALLIC\_ROUGHNESS**: `4` = `4`

Defined in: [src/material/mesh-standard-material.ts:77](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L77)

***

### BINDING\_TEXTURE\_METALLIC\_ROUGHNESS\_KEY

> `readonly` `static` **BINDING\_TEXTURE\_METALLIC\_ROUGHNESS\_KEY**: `"bindingMaterialTextureMetallicRoughness"` = `'bindingMaterialTextureMetallicRoughness'`

Defined in: [src/material/mesh-standard-material.ts:78](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L78)

***

### BINDING\_TEXTURE\_NORMAL

> `readonly` `static` **BINDING\_TEXTURE\_NORMAL**: `3` = `3`

Defined in: [src/material/mesh-standard-material.ts:75](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L75)

***

### BINDING\_TEXTURE\_NORMAL\_KEY

> `readonly` `static` **BINDING\_TEXTURE\_NORMAL\_KEY**: `"bindingMaterialTextureNormal"` = `'bindingMaterialTextureNormal'`

Defined in: [src/material/mesh-standard-material.ts:76](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L76)

***

### BINDING\_TEXTURE\_REFLECTION

> `readonly` `static` **BINDING\_TEXTURE\_REFLECTION**: `6` = `6`

Defined in: [src/material/mesh-standard-material.ts:81](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L81)

***

### BINDING\_TEXTURE\_REFLECTION\_KEY

> `readonly` `static` **BINDING\_TEXTURE\_REFLECTION\_KEY**: `"bindingMaterialTextureReflection"` = `'bindingMaterialTextureReflection'`

Defined in: [src/material/mesh-standard-material.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L82)

***

### BINDING\_UBO

> `readonly` `static` **BINDING\_UBO**: `0` = `0`

Defined in: [src/material/abstract-material.ts:91](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L91)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`BINDING_UBO`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#binding_ubo)

***

### BINDING\_UBO\_KEY

> `readonly` `static` **BINDING\_UBO\_KEY**: `"bindingMaterialUbo"` = `'bindingMaterialUbo'`

Defined in: [src/material/abstract-material.ts:92](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L92)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`BINDING_UBO_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#binding_ubo_key)

***

### INSTANCE\_COLOR\_LOCATION\_KEY

> `readonly` `static` **INSTANCE\_COLOR\_LOCATION\_KEY**: `"instanceColor"` = `INSTANCE_SHADER_KEYS.COLOR`

Defined in: [src/material/abstract-mesh-material.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L82)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`INSTANCE_COLOR_LOCATION_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#instance_color_location_key)

***

### INSTANCE\_MATRIX\_0\_LOCATION\_KEY

> `readonly` `static` **INSTANCE\_MATRIX\_0\_LOCATION\_KEY**: `"instanceMatrix0"` = `INSTANCE_SHADER_KEYS.MATRIX_0`

Defined in: [src/material/abstract-mesh-material.ts:78](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L78)

实例矩阵 4 列与实例颜色的 shader location 占位符键

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`INSTANCE_MATRIX_0_LOCATION_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#instance_matrix_0_location_key)

***

### INSTANCE\_MATRIX\_1\_LOCATION\_KEY

> `readonly` `static` **INSTANCE\_MATRIX\_1\_LOCATION\_KEY**: `"instanceMatrix1"` = `INSTANCE_SHADER_KEYS.MATRIX_1`

Defined in: [src/material/abstract-mesh-material.ts:79](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L79)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`INSTANCE_MATRIX_1_LOCATION_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#instance_matrix_1_location_key)

***

### INSTANCE\_MATRIX\_2\_LOCATION\_KEY

> `readonly` `static` **INSTANCE\_MATRIX\_2\_LOCATION\_KEY**: `"instanceMatrix2"` = `INSTANCE_SHADER_KEYS.MATRIX_2`

Defined in: [src/material/abstract-mesh-material.ts:80](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L80)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`INSTANCE_MATRIX_2_LOCATION_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#instance_matrix_2_location_key)

***

### INSTANCE\_MATRIX\_3\_LOCATION\_KEY

> `readonly` `static` **INSTANCE\_MATRIX\_3\_LOCATION\_KEY**: `"instanceMatrix3"` = `INSTANCE_SHADER_KEYS.MATRIX_3`

Defined in: [src/material/abstract-mesh-material.ts:81](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L81)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`INSTANCE_MATRIX_3_LOCATION_KEY`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#instance_matrix_3_location_key)

## Accessors

### albedoColor

#### Get Signature

> **get** **albedoColor**(): [`Color3`](../../../math/color3/classes/Color3.md)

Defined in: [src/material/abstract-material.ts:245](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L245)

##### Returns

[`Color3`](../../../math/color3/classes/Color3.md)

#### Set Signature

> **set** **albedoColor**(`color`): `void`

Defined in: [src/material/abstract-material.ts:324](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L324)

##### Parameters

###### color

[`Color3`](../../../math/color3/classes/Color3.md)

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`albedoColor`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#albedocolor)

***

### albedoColorSpace

#### Get Signature

> **get** **albedoColorSpace**(): [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/material/abstract-material.ts:248](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L248)

albedoColor 的输入颜色空间。

##### Returns

[`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

#### Set Signature

> **set** **albedoColorSpace**(`value`): `void`

Defined in: [src/material/abstract-material.ts:250](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L250)

##### Parameters

###### value

[`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`albedoColorSpace`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#albedocolorspace)

***

### albedoTexture

#### Get Signature

> **get** **albedoTexture**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/mesh-standard-material.ts:128](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L128)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

#### Set Signature

> **set** **albedoTexture**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:129](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L129)

##### Parameters

###### v

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

##### Returns

`void`

***

### aoTexture

#### Get Signature

> **get** **aoTexture**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/mesh-standard-material.ts:149](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L149)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

#### Set Signature

> **set** **aoTexture**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:150](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L150)

##### Parameters

###### v

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

##### Returns

`void`

***

### bindGroup

#### Get Signature

> **get** **bindGroup**(): `GPUBindGroup`

Defined in: [src/material/abstract-material.ts:177](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L177)

##### Returns

`GPUBindGroup`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`bindGroup`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#bindgroup)

***

### bindGroupLayout

#### Get Signature

> **get** **bindGroupLayout**(): `GPUBindGroupLayout`

Defined in: [src/material/abstract-material.ts:238](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L238)

##### Returns

`GPUBindGroupLayout`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`bindGroupLayout`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#bindgrouplayout)

***

### bindGroupLayoutDescriptor

#### Get Signature

> **get** **bindGroupLayoutDescriptor**(): `GPUBindGroupLayoutDescriptor`

Defined in: [src/material/abstract-material.ts:216](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L216)

##### Returns

`GPUBindGroupLayoutDescriptor`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`bindGroupLayoutDescriptor`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#bindgrouplayoutdescriptor)

***

### blendMode

#### Get Signature

> **get** **blendMode**(): [`BLEND_MODE`](../../../constant/enumerations/BLEND_MODE.md)

Defined in: [src/material/abstract-material.ts:385](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L385)

混合模式（仅在 `blend = true` 时生效）。
变化会改变管线特征签名，触发一次管线重建。

##### Returns

[`BLEND_MODE`](../../../constant/enumerations/BLEND_MODE.md)

#### Set Signature

> **set** **blendMode**(`mode`): `void`

Defined in: [src/material/abstract-material.ts:389](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L389)

##### Parameters

###### mode

[`BLEND_MODE`](../../../constant/enumerations/BLEND_MODE.md)

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`blendMode`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#blendmode)

***

### clipEpsilon

#### Get Signature

> **get** **clipEpsilon**(): `number`

Defined in: [src/material/abstract-mesh-material.ts:263](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L263)

裁剪边缘 epsilon（世界单位，用于抑制共面 z-fighting）

##### Returns

`number`

#### Set Signature

> **set** **clipEpsilon**(`value`): `void`

Defined in: [src/material/abstract-mesh-material.ts:265](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L265)

##### Parameters

###### value

`number`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`clipEpsilon`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#clipepsilon)

***

### clipIntersection

#### Get Signature

> **get** **clipIntersection**(): `boolean`

Defined in: [src/material/abstract-mesh-material.ts:253](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L253)

多平面组合语义：false=并集（任一平面外即丢弃），true=交集（全部平面外才丢弃）

##### Returns

`boolean`

#### Set Signature

> **set** **clipIntersection**(`value`): `void`

Defined in: [src/material/abstract-mesh-material.ts:256](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L256)

切换组合语义只写 uniform，不重建管线

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`clipIntersection`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#clipintersection)

***

### clipPlanes

#### Get Signature

> **get** **clipPlanes**(): readonly [`Plane`](../../../math/plane/classes/Plane.md)[]

Defined in: [src/material/abstract-mesh-material.ts:181](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L181)

世界空间裁剪平面（只读视图；移动平面后请调用 [updateClipPlanes](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#updateclipplanes)）

##### Returns

readonly [`Plane`](../../../math/plane/classes/Plane.md)[]

#### Set Signature

> **set** **clipPlanes**(`planes`): `void`

Defined in: [src/material/abstract-mesh-material.ts:188](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L188)

设置世界空间裁剪平面。
仅"空 ↔ 非空"切换会失效管线特征签名（产生/移除 `USE_CLIP_PLANES_WORLD` 变体）；
平面数量与数值变化只写 uniform，不会重建管线。

##### Parameters

###### planes

readonly [`Plane`](../../../math/plane/classes/Plane.md)[] \| `null` \| `undefined`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`clipPlanes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#clipplanes)

***

### colorWrite

#### Get Signature

> **get** **colorWrite**(): `boolean`

Defined in: [src/material/abstract-material.ts:400](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L400)

是否写入颜色（默认 true）。
`false` 时管线 `writeMask = 0`，适合模板遮罩/封口 mask 趟：只写深度/模板，不写颜色。
变化会改变管线特征签名。

##### Returns

`boolean`

#### Set Signature

> **set** **colorWrite**(`value`): `void`

Defined in: [src/material/abstract-material.ts:404](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L404)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`colorWrite`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#colorwrite)

***

### depthCompare

#### Get Signature

> **get** **depthCompare**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`DEPTH_COMPARE_MODE`](../../../constant/enumerations/DEPTH_COMPARE_MODE.md)\>

Defined in: [src/material/abstract-material.ts:417](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L417)

深度比较覆盖。
- null（默认）：沿用视口 `depthOptions.depthCompare`；
- 其他值：该材质使用自己的比较函数（如 mask 趟用 `LESS`、封口面用 `ALWAYS`）。

变化会改变管线特征签名。

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`DEPTH_COMPARE_MODE`](../../../constant/enumerations/DEPTH_COMPARE_MODE.md)\>

#### Set Signature

> **set** **depthCompare**(`value`): `void`

Defined in: [src/material/abstract-material.ts:421](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L421)

##### Parameters

###### value

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`DEPTH_COMPARE_MODE`](../../../constant/enumerations/DEPTH_COMPARE_MODE.md)\>

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`depthCompare`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#depthcompare)

***

### depthWriteEnabled

#### Get Signature

> **get** **depthWriteEnabled**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`boolean`\>

Defined in: [src/material/abstract-material.ts:371](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L371)

深度写覆盖。
- null（默认）：沿用视口 `depthOptions.depthWriteEnabled`；
- false：适合半透明粒子/特效，避免互相深度裁剪；
- true：强制写入深度。

变化会改变管线特征签名（缓存键），触发一次管线重建。

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`boolean`\>

#### Set Signature

> **set** **depthWriteEnabled**(`value`): `void`

Defined in: [src/material/abstract-material.ts:375](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L375)

##### Parameters

###### value

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`boolean`\>

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`depthWriteEnabled`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#depthwriteenabled)

***

### envMapIntensity

#### Get Signature

> **get** **envMapIntensity**(): `number`

Defined in: [src/material/mesh-standard-material.ts:183](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L183)

IBL 环境强度（只影响 `USE_IBL` 分支）。

##### Returns

`number`

#### Set Signature

> **set** **envMapIntensity**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:184](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L184)

##### Parameters

###### v

`number`

##### Returns

`void`

***

### featureKey

#### Get Signature

> **get** **featureKey**(): `string`

Defined in: [src/material/abstract-material.ts:148](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L148)

惰性计算的管线特征签名

##### Returns

`string`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`featureKey`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#featurekey)

***

### fogEnabled

#### Get Signature

> **get** **fogEnabled**(): `boolean`

Defined in: [src/material/abstract-material.ts:350](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L350)

##### Returns

`boolean`

#### Set Signature

> **set** **fogEnabled**(`value`): `void`

Defined in: [src/material/abstract-material.ts:357](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L357)

材质级雾开关。
关闭后该材质编译出的着色器不包含雾代码（不定义 `USE_FOG`），
因此会改变管线特征签名并触发一次管线重建；用于 UI / 线框等需要排除雾的物体。

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`fogEnabled`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#fogenabled)

***

### hasLocalClipPlanes

#### Get Signature

> **get** **hasLocalClipPlanes**(): `boolean`

Defined in: [src/material/abstract-mesh-material.ts:250](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L250)

是否启用对象本地空间裁剪（对应编译开关 `USE_CLIP_PLANES_LOCAL`）

##### Returns

`boolean`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`hasLocalClipPlanes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#haslocalclipplanes)

***

### hasWorldClipPlanes

#### Get Signature

> **get** **hasWorldClipPlanes**(): `boolean`

Defined in: [src/material/abstract-mesh-material.ts:247](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L247)

是否启用世界空间裁剪（对应编译开关 `USE_CLIP_PLANES_WORLD`）

##### Returns

`boolean`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`hasWorldClipPlanes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#hasworldclipplanes)

***

### instanceColorAlpha

#### Get Signature

> **get** **instanceColorAlpha**(): `boolean`

Defined in: [src/material/abstract-mesh-material.ts:142](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L142)

每实例颜色 alpha 开关。
开启后片元会把 `instanceColor.a` 乘进最终 alpha（并在接近 0 时 discard）；
会改变管线特征签名，需与 `geometry.hasInstanceColor` 同时成立才生效。

##### Returns

`boolean`

#### Set Signature

> **set** **instanceColorAlpha**(`value`): `void`

Defined in: [src/material/abstract-mesh-material.ts:146](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L146)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`instanceColorAlpha`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#instancecoloralpha)

***

### lightmapColorSpace

#### Get Signature

> **get** **lightmapColorSpace**(): [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/material/mesh-standard-material.ts:186](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L186)

##### Returns

[`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

#### Set Signature

> **set** **lightmapColorSpace**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:187](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L187)

##### Parameters

###### v

[`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

##### Returns

`void`

***

### lightmapIntensity

#### Get Signature

> **get** **lightmapIntensity**(): `number`

Defined in: [src/material/mesh-standard-material.ts:179](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L179)

##### Returns

`number`

#### Set Signature

> **set** **lightmapIntensity**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:180](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L180)

##### Parameters

###### v

`number`

##### Returns

`void`

***

### lightmapTexture

#### Get Signature

> **get** **lightmapTexture**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/mesh-standard-material.ts:172](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L172)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

#### Set Signature

> **set** **lightmapTexture**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:173](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L173)

##### Parameters

###### v

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

##### Returns

`void`

***

### localClipPlanes

#### Get Signature

> **get** **localClipPlanes**(): readonly [`Plane`](../../../math/plane/classes/Plane.md)[]

Defined in: [src/material/abstract-mesh-material.ts:193](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L193)

对象本地空间裁剪平面（只读视图）

##### Returns

readonly [`Plane`](../../../math/plane/classes/Plane.md)[]

#### Set Signature

> **set** **localClipPlanes**(`planes`): `void`

Defined in: [src/material/abstract-mesh-material.ts:196](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L196)

设置对象本地空间裁剪平面（语义同 [clipPlanes](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#clipplanes)，影响 `USE_CLIP_PLANES_LOCAL`）

##### Parameters

###### planes

readonly [`Plane`](../../../math/plane/classes/Plane.md)[] \| `null` \| `undefined`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`localClipPlanes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#localclipplanes)

***

### metallic

#### Get Signature

> **get** **metallic**(): `number`

Defined in: [src/material/mesh-standard-material.ts:163](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L163)

##### Returns

`number`

#### Set Signature

> **set** **metallic**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:164](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L164)

##### Parameters

###### v

`number`

##### Returns

`void`

***

### metallicRoughnessTexture

#### Get Signature

> **get** **metallicRoughnessTexture**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/mesh-standard-material.ts:142](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L142)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

#### Set Signature

> **set** **metallicRoughnessTexture**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:143](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L143)

##### Parameters

###### v

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

##### Returns

`void`

***

### normalTexture

#### Get Signature

> **get** **normalTexture**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/mesh-standard-material.ts:135](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L135)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

#### Set Signature

> **set** **normalTexture**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:136](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L136)

##### Parameters

###### v

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

##### Returns

`void`

***

### opacity

#### Get Signature

> **get** **opacity**(): `number`

Defined in: [src/material/abstract-material.ts:336](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L336)

##### Returns

`number`

#### Set Signature

> **set** **opacity**(`opacity`): `void`

Defined in: [src/material/abstract-material.ts:329](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L329)

##### Parameters

###### opacity

`number`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`opacity`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#opacity)

***

### reflectionIntensity

#### Get Signature

> **get** **reflectionIntensity**(): `number`

Defined in: [src/material/mesh-standard-material.ts:169](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L169)

##### Returns

`number`

#### Set Signature

> **set** **reflectionIntensity**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:170](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L170)

##### Parameters

###### v

`number`

##### Returns

`void`

***

### reflectionTexture

#### Get Signature

> **get** **reflectionTexture**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/mesh-standard-material.ts:156](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L156)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

#### Set Signature

> **set** **reflectionTexture**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:157](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L157)

##### Parameters

###### v

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

##### Returns

`void`

***

### roughness

#### Get Signature

> **get** **roughness**(): `number`

Defined in: [src/material/mesh-standard-material.ts:166](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L166)

##### Returns

`number`

#### Set Signature

> **set** **roughness**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:167](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L167)

##### Parameters

###### v

`number`

##### Returns

`void`

***

### side

#### Get Signature

> **get** **side**(): [`MESH_MATERIAL_SIDE`](../../../constant/enumerations/MESH_MATERIAL_SIDE.md)

Defined in: [src/material/abstract-material.ts:338](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L338)

##### Returns

[`MESH_MATERIAL_SIDE`](../../../constant/enumerations/MESH_MATERIAL_SIDE.md)

#### Set Signature

> **set** **side**(`value`): `void`

Defined in: [src/material/abstract-material.ts:344](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L344)

面朝向（决定 cullMode）。变化会触发管线重建。
供多趟绘制变体使用（如封口 mask 趟需要画背面 → `MESH_MATERIAL_SIDE.BACK`）。

##### Parameters

###### value

[`MESH_MATERIAL_SIDE`](../../../constant/enumerations/MESH_MATERIAL_SIDE.md)

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`side`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#side)

***

### stencilEnabled

#### Get Signature

> **get** **stencilEnabled**(): `boolean`

Defined in: [src/material/abstract-material.ts:439](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L439)

是否启用模板（NONE 之外的所有模式）

##### Returns

`boolean`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`stencilEnabled`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#stencilenabled)

***

### stencilMode

#### Get Signature

> **get** **stencilMode**(): [`STENCIL_PASS_MODE`](../../../constant/enumerations/STENCIL_PASS_MODE.md)

Defined in: [src/material/abstract-material.ts:428](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L428)

语义化模板模式（进入管线特征签名）

##### Returns

[`STENCIL_PASS_MODE`](../../../constant/enumerations/STENCIL_PASS_MODE.md)

#### Set Signature

> **set** **stencilMode**(`mode`): `void`

Defined in: [src/material/abstract-material.ts:432](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L432)

##### Parameters

###### mode

[`STENCIL_PASS_MODE`](../../../constant/enumerations/STENCIL_PASS_MODE.md)

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`stencilMode`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#stencilmode)

***

### stencilReference

#### Get Signature

> **get** **stencilReference**(): `number`

Defined in: [src/material/abstract-material.ts:448](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L448)

动态模板参考值（0-255）。
WebGPU 通过 `RenderPassEncoder.setStencilReference` 按 draw 设置，
因此修改它 **不会** 重建管线。

##### Returns

`number`

#### Set Signature

> **set** **stencilReference**(`value`): `void`

Defined in: [src/material/abstract-material.ts:452](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L452)

##### Parameters

###### value

`number`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`stencilReference`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#stencilreference)

***

### topology

#### Get Signature

> **get** **topology**(): [`TOPOLOGY`](../../../constant/enumerations/TOPOLOGY.md)

Defined in: [src/material/abstract-mesh-material.ts:133](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L133)

##### Returns

[`TOPOLOGY`](../../../constant/enumerations/TOPOLOGY.md)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`topology`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#topology)

***

### uniformBufferRes

#### Get Signature

> **get** **uniformBufferRes**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`GPUBufferResource`](../../../core/resource/gpu-buffer-resource/classes/GPUBufferResource.md)\>

Defined in: [src/material/abstract-material.ts:456](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L456)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`GPUBufferResource`](../../../core/resource/gpu-buffer-resource/classes/GPUBufferResource.md)\>

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`uniformBufferRes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#uniformbufferres)

***

### useEnvironment

#### Get Signature

> **get** **useEnvironment**(): `boolean`

Defined in: [src/material/mesh-standard-material.ts:195](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L195)

IBL 开关：改变会切换 shader define（`USE_IBL`），因此要失效管线特征签名。

##### Returns

`boolean`

#### Set Signature

> **set** **useEnvironment**(`v`): `void`

Defined in: [src/material/mesh-standard-material.ts:196](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L196)

##### Parameters

###### v

`boolean`

##### Returns

`void`

***

### version

#### Get Signature

> **get** **version**(): `number`

Defined in: [src/material/abstract-material.ts:123](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L123)

##### Returns

`number`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`version`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#version)

***

### vertexColorAlpha

#### Get Signature

> **get** **vertexColorAlpha**(): `boolean`

Defined in: [src/material/abstract-mesh-material.ts:170](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L170)

是否把顶点色 alpha 乘进最终 alpha（默认 false）。
只有 `vertexColors` 生效且材质透明时才有实际效果；切换会重建一次管线。

##### Returns

`boolean`

#### Set Signature

> **set** **vertexColorAlpha**(`value`): `void`

Defined in: [src/material/abstract-mesh-material.ts:174](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L174)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`vertexColorAlpha`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#vertexcoloralpha)

***

### vertexColors

#### Get Signature

> **get** **vertexColors**(): `boolean`

Defined in: [src/material/abstract-mesh-material.ts:156](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L156)

是否启用几何体自带的每顶点颜色（默认 true）。
仅在几何体 `hasVertexColors` 时生效（`USE_VERTEX_COLOR`）；切换会重建一次管线。

##### Returns

`boolean`

#### Set Signature

> **set** **vertexColors**(`value`): `void`

Defined in: [src/material/abstract-mesh-material.ts:160](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L160)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`vertexColors`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#vertexcolors)

## Methods

### addClipPlane()

> **addClipPlane**(`plane`): `void`

Defined in: [src/material/abstract-mesh-material.ts:200](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L200)

#### Parameters

##### plane

[`Plane`](../../../math/plane/classes/Plane.md)

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`addClipPlane`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#addclipplane)

***

### addLocalClipPlane()

> **addLocalClipPlane**(`plane`): `void`

Defined in: [src/material/abstract-mesh-material.ts:223](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L223)

#### Parameters

##### plane

[`Plane`](../../../math/plane/classes/Plane.md)

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`addLocalClipPlane`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#addlocalclipplane)

***

### clearClipPlanes()

> **clearClipPlanes**(): `void`

Defined in: [src/material/abstract-mesh-material.ts:216](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L216)

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`clearClipPlanes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#clearclipplanes)

***

### clearLocalClipPlanes()

> **clearLocalClipPlanes**(): `void`

Defined in: [src/material/abstract-mesh-material.ts:239](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L239)

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`clearLocalClipPlanes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#clearlocalclipplanes)

***

### clone()

> **clone**(): `MeshStandardMaterial`

Defined in: [src/material/mesh-standard-material.ts:314](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L314)

复制材质：贴图按引用共享、裁剪平面数组复制、PBR 参数与渲染状态一并复制。
变体拥有独立 UBO/BindGroup；销毁变体时不会销毁共享贴图。

#### Returns

`MeshStandardMaterial`

#### Overrides

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`clone`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#clone)

***

### createPassVariant()

> **createPassVariant**(`overrides?`): [`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md)

Defined in: [src/material/abstract-mesh-material.ts:354](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L354)

生成绘制趟变体：复制本材质并覆盖管线/排序状态。
变体拥有独立 UBO 与 BindGroup，但共享贴图；销毁时调用 `destroy()`（不会销毁共享贴图）。

典型用法（封口 mask 趟）：
```ts
const mask = material.createPassVariant({
    side: MESH_MATERIAL_SIDE.BACK,
    colorWrite: false, blend: false,
    depthWriteEnabled: false, depthCompare: DEPTH_COMPARE_MODE.LESS,
    stencilMode: STENCIL_PASS_MODE.MASK_WRITE, renderOrder: 1000,
});
```

#### Parameters

##### overrides?

[`MaterialPassVariantOverrides`](../../abstract-mesh-material/interfaces/MaterialPassVariantOverrides.md) = `{}`

#### Returns

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md)

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`createPassVariant`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#createpassvariant)

***

### destroy()

> **destroy**(`destroyTextures?`): `void`

Defined in: [src/material/mesh-standard-material.ts:350](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L350)

#### Parameters

##### destroyTextures?

`boolean` = `false`

#### Returns

`void`

#### Overrides

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`destroy`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#destroy)

***

### getShaderCode()

> **getShaderCode**(`geometry`, `context?`): `string`

Defined in: [src/material/mesh-standard-material.ts:203](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/mesh-standard-material.ts#L203)

#### Parameters

##### geometry

[`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

##### context?

[`MaterialShaderContext`](../../material-shader-context/interfaces/MaterialShaderContext.md)

#### Returns

`string`

#### Overrides

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`getShaderCode`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#getshadercode)

***

### invalidateBindGroup()

> **invalidateBindGroup**(): `void`

Defined in: [src/material/abstract-material.ts:159](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L159)

使缓存的 BindGroup 失效。
贴图等"绑定资源"变化后必须调用，否则会继续绑定旧纹理。

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`invalidateBindGroup`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#invalidatebindgroup)

***

### invalidateBindGroupLayout()

> **invalidateBindGroupLayout**(): `void`

Defined in: [src/material/abstract-material.ts:206](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L206)

使 BindGroupLayout 也失效（子类若动态增删绑定点时调用）。
一般材质只需 [invalidateBindGroup](../../abstract-material/classes/AbstractMaterial.md#invalidatebindgroup)。

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`invalidateBindGroupLayout`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#invalidatebindgrouplayout)

***

### invalidateFeatureKey()

> **invalidateFeatureKey**(): `void`

Defined in: [src/material/abstract-material.ts:164](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L164)

使管线特征签名失效（会影响 shader define 的状态变化后调用）

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`invalidateFeatureKey`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#invalidatefeaturekey)

***

### needsUpdate()

> **needsUpdate**(): `void`

Defined in: [src/material/abstract-material.ts:168](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L168)

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`needsUpdate`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#needsupdate)

***

### recreate()

> **recreate**(): `void`

Defined in: [src/material/abstract-material.ts:477](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L477)

设备丢失恢复后重建材质 GPU 状态。
Uniform Buffer 由 ResourceManager 统一重建，这里重新上传参数并失效旧 BindGroup。

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`recreate`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#recreate)

***

### removeClipPlane()

> **removeClipPlane**(`plane`): `void`

Defined in: [src/material/abstract-mesh-material.ts:208](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L208)

#### Parameters

##### plane

[`Plane`](../../../math/plane/classes/Plane.md)

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`removeClipPlane`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#removeclipplane)

***

### removeLocalClipPlane()

> **removeLocalClipPlane**(`plane`): `void`

Defined in: [src/material/abstract-mesh-material.ts:231](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L231)

#### Parameters

##### plane

[`Plane`](../../../math/plane/classes/Plane.md)

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`removeLocalClipPlane`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#removelocalclipplane)

***

### updateClipPlanes()

> **updateClipPlanes**(): `void`

Defined in: [src/material/abstract-mesh-material.ts:276](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L276)

平面数值被外部修改后手动刷新 uniform（例如每帧移动剖切面）。
只上传数据，不重建管线、不失效 BindGroup。

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`updateClipPlanes`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#updateclipplanes)

***

### recreateAll()

> `static` **recreateAll**(): `void`

Defined in: [src/material/abstract-material.ts:496](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L496)

设备丢失恢复时重建全部已创建材质

#### Returns

`void`

#### Inherited from

[`AbstractMeshMaterial`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md).[`recreateAll`](../../abstract-mesh-material/classes/AbstractMeshMaterial.md#recreateall)
