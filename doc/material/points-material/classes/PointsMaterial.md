[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/points-material](../README.md) / PointsMaterial

# Class: PointsMaterial

Defined in: [src/material/points-material.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L26)

点精灵材质（供 `PointsGeometry` 等点集几何使用）。

## Extends

- [`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md)

## Extended by

- [`ParticleMaterial`](../../../particle/particle-material/classes/ParticleMaterial.md)

## Constructors

### Constructor

> **new PointsMaterial**(`config?`): `PointsMaterial`

Defined in: [src/material/points-material.ts:35](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L35)

#### Parameters

##### config?

`Partial`\<[`PointsMaterialConfig`](../interfaces/PointsMaterialConfig.md)\> = `{}`

#### Returns

`PointsMaterial`

#### Overrides

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`constructor`](../../abstract-material/classes/AbstractMaterial.md#constructor)

## Properties

### \_bindGroup

> **\_bindGroup**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`GPUBindGroup`\> = `null`

Defined in: [src/material/abstract-material.ts:60](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L60)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`_bindGroup`](../../abstract-material/classes/AbstractMaterial.md#_bindgroup)

***

### blend

> **blend**: `boolean` = `true`

Defined in: [src/material/abstract-material.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L57)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`blend`](../../abstract-material/classes/AbstractMaterial.md#blend)

***

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/material/abstract-material.ts:56](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L56)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`enabled`](../../abstract-material/classes/AbstractMaterial.md#enabled)

***

### id

> `readonly` **id**: `string`

Defined in: [src/material/abstract-material.ts:55](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L55)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`id`](../../abstract-material/classes/AbstractMaterial.md#id)

***

### name

> `readonly` **name**: `string`

Defined in: [src/material/abstract-material.ts:54](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L54)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`name`](../../abstract-material/classes/AbstractMaterial.md#name)

***

### renderOrder

> **renderOrder**: `number` = `0`

Defined in: [src/material/abstract-material.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L58)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`renderOrder`](../../abstract-material/classes/AbstractMaterial.md#renderorder)

***

### BINDING\_SAMPLER

> `readonly` `static` **BINDING\_SAMPLER**: `1` = `1`

Defined in: [src/material/abstract-material.ts:93](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L93)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`BINDING_SAMPLER`](../../abstract-material/classes/AbstractMaterial.md#binding_sampler)

***

### BINDING\_SAMPLER\_KEY

> `readonly` `static` **BINDING\_SAMPLER\_KEY**: `"bindingMaterialSampler"` = `'bindingMaterialSampler'`

Defined in: [src/material/abstract-material.ts:94](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L94)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`BINDING_SAMPLER_KEY`](../../abstract-material/classes/AbstractMaterial.md#binding_sampler_key)

***

### BINDING\_TEXTURE\_ALBEDO

> `readonly` `static` **BINDING\_TEXTURE\_ALBEDO**: `2` = `2`

Defined in: [src/material/points-material.ts:32](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L32)

***

### BINDING\_TEXTURE\_ALBEDO\_KEY

> `readonly` `static` **BINDING\_TEXTURE\_ALBEDO\_KEY**: `"bindingMaterialTextureAlbedo"` = `'bindingMaterialTextureAlbedo'`

Defined in: [src/material/points-material.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L33)

***

### BINDING\_UBO

> `readonly` `static` **BINDING\_UBO**: `0` = `0`

Defined in: [src/material/abstract-material.ts:91](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L91)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`BINDING_UBO`](../../abstract-material/classes/AbstractMaterial.md#binding_ubo)

***

### BINDING\_UBO\_KEY

> `readonly` `static` **BINDING\_UBO\_KEY**: `"bindingMaterialUbo"` = `'bindingMaterialUbo'`

Defined in: [src/material/abstract-material.ts:92](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L92)

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`BINDING_UBO_KEY`](../../abstract-material/classes/AbstractMaterial.md#binding_ubo_key)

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

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`albedoColor`](../../abstract-material/classes/AbstractMaterial.md#albedocolor)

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

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`albedoColorSpace`](../../abstract-material/classes/AbstractMaterial.md#albedocolorspace)

***

### bindGroup

#### Get Signature

> **get** **bindGroup**(): `GPUBindGroup`

Defined in: [src/material/abstract-material.ts:177](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L177)

##### Returns

`GPUBindGroup`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`bindGroup`](../../abstract-material/classes/AbstractMaterial.md#bindgroup)

***

### bindGroupLayout

#### Get Signature

> **get** **bindGroupLayout**(): `GPUBindGroupLayout`

Defined in: [src/material/abstract-material.ts:238](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L238)

##### Returns

`GPUBindGroupLayout`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`bindGroupLayout`](../../abstract-material/classes/AbstractMaterial.md#bindgrouplayout)

***

### bindGroupLayoutDescriptor

#### Get Signature

> **get** **bindGroupLayoutDescriptor**(): `GPUBindGroupLayoutDescriptor`

Defined in: [src/material/abstract-material.ts:216](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L216)

##### Returns

`GPUBindGroupLayoutDescriptor`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`bindGroupLayoutDescriptor`](../../abstract-material/classes/AbstractMaterial.md#bindgrouplayoutdescriptor)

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

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`blendMode`](../../abstract-material/classes/AbstractMaterial.md#blendmode)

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`colorWrite`](../../mesh-standard-material/classes/MeshStandardMaterial.md#colorwrite)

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`depthCompare`](../../mesh-standard-material/classes/MeshStandardMaterial.md#depthcompare)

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`depthWriteEnabled`](../../mesh-standard-material/classes/MeshStandardMaterial.md#depthwriteenabled)

***

### featureKey

#### Get Signature

> **get** **featureKey**(): `string`

Defined in: [src/material/abstract-material.ts:148](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L148)

惰性计算的管线特征签名

##### Returns

`string`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`featureKey`](../../abstract-material/classes/AbstractMaterial.md#featurekey)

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`fogEnabled`](../../mesh-standard-material/classes/MeshStandardMaterial.md#fogenabled)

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`opacity`](../../mesh-standard-material/classes/MeshStandardMaterial.md#opacity)

***

### pointSize

#### Get Signature

> **get** **pointSize**(): `number`

Defined in: [src/material/points-material.ts:101](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L101)

##### Returns

`number`

#### Set Signature

> **set** **pointSize**(`v`): `void`

Defined in: [src/material/points-material.ts:102](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L102)

##### Parameters

###### v

`number`

##### Returns

`void`

***

### pointTexture

#### Get Signature

> **get** **pointTexture**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

Defined in: [src/material/points-material.ts:111](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L111)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

#### Set Signature

> **set** **pointTexture**(`tex`): `void`

Defined in: [src/material/points-material.ts:112](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L112)

##### Parameters

###### tex

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md)\<[`TextureCreateOptions`](../../../texture/texture-options/interfaces/TextureCreateOptions.md)\>\>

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`side`](../../mesh-standard-material/classes/MeshStandardMaterial.md#side)

***

### sizeMode

#### Get Signature

> **get** **sizeMode**(): [`POINT_SIZE_MODE`](../../../constant/enumerations/POINT_SIZE_MODE.md)

Defined in: [src/material/points-material.ts:106](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L106)

##### Returns

[`POINT_SIZE_MODE`](../../../constant/enumerations/POINT_SIZE_MODE.md)

#### Set Signature

> **set** **sizeMode**(`m`): `void`

Defined in: [src/material/points-material.ts:107](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L107)

##### Parameters

###### m

[`POINT_SIZE_MODE`](../../../constant/enumerations/POINT_SIZE_MODE.md)

##### Returns

`void`

***

### stencilEnabled

#### Get Signature

> **get** **stencilEnabled**(): `boolean`

Defined in: [src/material/abstract-material.ts:439](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L439)

是否启用模板（NONE 之外的所有模式）

##### Returns

`boolean`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`stencilEnabled`](../../abstract-material/classes/AbstractMaterial.md#stencilenabled)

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`stencilMode`](../../mesh-standard-material/classes/MeshStandardMaterial.md#stencilmode)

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

[`MeshStandardMaterial`](../../mesh-standard-material/classes/MeshStandardMaterial.md).[`stencilReference`](../../mesh-standard-material/classes/MeshStandardMaterial.md#stencilreference)

***

### topology

#### Get Signature

> **get** **topology**(): [`TOPOLOGY`](../../../constant/enumerations/TOPOLOGY.md)

Defined in: [src/material/points-material.ts:42](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L42)

##### Returns

[`TOPOLOGY`](../../../constant/enumerations/TOPOLOGY.md)

#### Overrides

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`topology`](../../abstract-material/classes/AbstractMaterial.md#topology)

***

### uniformBufferRes

#### Get Signature

> **get** **uniformBufferRes**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`GPUBufferResource`](../../../core/resource/gpu-buffer-resource/classes/GPUBufferResource.md)\>

Defined in: [src/material/abstract-material.ts:456](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L456)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`GPUBufferResource`](../../../core/resource/gpu-buffer-resource/classes/GPUBufferResource.md)\>

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`uniformBufferRes`](../../abstract-material/classes/AbstractMaterial.md#uniformbufferres)

***

### version

#### Get Signature

> **get** **version**(): `number`

Defined in: [src/material/abstract-material.ts:123](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L123)

##### Returns

`number`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`version`](../../abstract-material/classes/AbstractMaterial.md#version)

## Methods

### destroy()

> **destroy**(`destroyTex?`): `void`

Defined in: [src/material/points-material.ts:120](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L120)

#### Parameters

##### destroyTex?

`boolean` = `false`

#### Returns

`void`

#### Overrides

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`destroy`](../../abstract-material/classes/AbstractMaterial.md#destroy)

***

### getShaderCode()

> **getShaderCode**(`geometry`, `context?`): `string`

Defined in: [src/material/points-material.ts:50](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/points-material.ts#L50)

#### Parameters

##### geometry

[`PointsGeometry`](../../../geometry/points-geometry/classes/PointsGeometry.md)

##### context?

[`MaterialShaderContext`](../../material-shader-context/interfaces/MaterialShaderContext.md)

#### Returns

`string`

#### Overrides

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`getShaderCode`](../../abstract-material/classes/AbstractMaterial.md#getshadercode)

***

### invalidateBindGroup()

> **invalidateBindGroup**(): `void`

Defined in: [src/material/abstract-material.ts:159](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L159)

使缓存的 BindGroup 失效。
贴图等"绑定资源"变化后必须调用，否则会继续绑定旧纹理。

#### Returns

`void`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`invalidateBindGroup`](../../abstract-material/classes/AbstractMaterial.md#invalidatebindgroup)

***

### invalidateBindGroupLayout()

> **invalidateBindGroupLayout**(): `void`

Defined in: [src/material/abstract-material.ts:206](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L206)

使 BindGroupLayout 也失效（子类若动态增删绑定点时调用）。
一般材质只需 [invalidateBindGroup](../../abstract-material/classes/AbstractMaterial.md#invalidatebindgroup)。

#### Returns

`void`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`invalidateBindGroupLayout`](../../abstract-material/classes/AbstractMaterial.md#invalidatebindgrouplayout)

***

### invalidateFeatureKey()

> **invalidateFeatureKey**(): `void`

Defined in: [src/material/abstract-material.ts:164](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L164)

使管线特征签名失效（会影响 shader define 的状态变化后调用）

#### Returns

`void`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`invalidateFeatureKey`](../../abstract-material/classes/AbstractMaterial.md#invalidatefeaturekey)

***

### needsUpdate()

> **needsUpdate**(): `void`

Defined in: [src/material/abstract-material.ts:168](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L168)

#### Returns

`void`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`needsUpdate`](../../abstract-material/classes/AbstractMaterial.md#needsupdate)

***

### recreate()

> **recreate**(): `void`

Defined in: [src/material/abstract-material.ts:477](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L477)

设备丢失恢复后重建材质 GPU 状态。
Uniform Buffer 由 ResourceManager 统一重建，这里重新上传参数并失效旧 BindGroup。

#### Returns

`void`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`recreate`](../../abstract-material/classes/AbstractMaterial.md#recreate)

***

### recreateAll()

> `static` **recreateAll**(): `void`

Defined in: [src/material/abstract-material.ts:496](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-material.ts#L496)

设备丢失恢复时重建全部已创建材质

#### Returns

`void`

#### Inherited from

[`AbstractMaterial`](../../abstract-material/classes/AbstractMaterial.md).[`recreateAll`](../../abstract-material/classes/AbstractMaterial.md#recreateall)
