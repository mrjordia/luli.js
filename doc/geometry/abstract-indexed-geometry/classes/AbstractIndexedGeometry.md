[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [geometry/abstract-indexed-geometry](../README.md) / AbstractIndexedGeometry

# Abstract Class: AbstractIndexedGeometry

Defined in: [src/geometry/abstract-indexed-geometry.ts:16](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-indexed-geometry.ts#L16)

索引几何体抽象基类（顶点属性 + 索引缓冲）。

## Extends

- [`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md)

## Extended by

- [`AbstractMeshGeometry`](../../abstract-mesh-geometry/classes/AbstractMeshGeometry.md)
- [`PointsGeometry`](../../points-geometry/classes/PointsGeometry.md)
- [`ParticleGeometry`](../../../particle/particle-geometry/classes/ParticleGeometry.md)

## Constructors

### Constructor

> **new AbstractIndexedGeometry**(`config?`): `AbstractIndexedGeometry`

Defined in: [src/geometry/abstract-geometry.ts:42](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L42)

#### Parameters

##### config?

`Partial`\<[`AbstractGeometryConfig`](../../abstract-geometry/interfaces/AbstractGeometryConfig.md)\> = `{}`

#### Returns

`AbstractIndexedGeometry`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`constructor`](../../abstract-geometry/classes/AbstractGeometry.md#constructor)

## Properties

### aabb

> `readonly` **aabb**: [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/geometry/abstract-geometry.ts:40](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L40)

本地模型轴对齐包围盒（用于阴影范围计算）

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`aabb`](../../abstract-geometry/classes/AbstractGeometry.md#aabb)

***

### boundingSphere

> `readonly` **boundingSphere**: [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/geometry/abstract-geometry.ts:30](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L30)

本地模型包围球（用于视锥剔除）

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`boundingSphere`](../../abstract-geometry/classes/AbstractGeometry.md#boundingsphere)

***

### id

> `readonly` **id**: `string`

Defined in: [src/geometry/abstract-geometry.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L27)

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`id`](../../abstract-geometry/classes/AbstractGeometry.md#id)

***

### instanceCount

> **instanceCount**: `number` = `1`

Defined in: [src/geometry/abstract-geometry.ts:28](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L28)

本次绘制的实例数；非实例化几何体为 1

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`instanceCount`](../../abstract-geometry/classes/AbstractGeometry.md#instancecount)

***

### POSITION\_LOCATION

> `readonly` `static` **POSITION\_LOCATION**: [`POSITION`](../../../constant/enumerations/VERTEX_ATTRIBUTE_LOCATION.md#position) = `VERTEX_ATTRIBUTE_LOCATION.POSITION`

Defined in: [src/geometry/abstract-geometry.ts:63](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L63)

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`POSITION_LOCATION`](../../abstract-geometry/classes/AbstractGeometry.md#position_location)

***

### POSITION\_LOCATION\_KEY

> `readonly` `static` **POSITION\_LOCATION\_KEY**: `"positionLocation"` = `'positionLocation'`

Defined in: [src/geometry/abstract-geometry.ts:64](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L64)

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`POSITION_LOCATION_KEY`](../../abstract-geometry/classes/AbstractGeometry.md#position_location_key)

## Accessors

### hasInstanceColor

#### Get Signature

> **get** **hasInstanceColor**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:86](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L86)

是否携带每实例颜色；几何体本身不承载实例状态，固定为 false

##### Returns

`boolean`

是否携带每实例颜色（决定 USE_INSTANCE_COLOR 编译开关与实例布局 stride）

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`hasInstanceColor`](../../abstract-geometry/classes/AbstractGeometry.md#hasinstancecolor)

***

### hasTangents

#### Get Signature

> **get** **hasTangents**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:76](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L76)

是否携带切线数据；非网格几何体固定为 false（网格几何体按实际数据覆盖）

##### Returns

`boolean`

是否携带切线数据（决定 USE_TANGENT 编译开关）

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`hasTangents`](../../abstract-geometry/classes/AbstractGeometry.md#hastangents)

***

### hasVertexColors

#### Get Signature

> **get** **hasVertexColors**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:81](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L81)

是否携带每顶点颜色；非网格几何体固定为 false（网格几何体按实际数据覆盖）

##### Returns

`boolean`

是否携带每顶点颜色（与 `USE_VERTEX_COLOR` 编译开关对应）。
语义：线性值，rgb 与材质 albedo 相乘；alpha 是否参与由材质开关决定。

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`hasVertexColors`](../../abstract-geometry/classes/AbstractGeometry.md#hasvertexcolors)

***

### indexBuffer

#### Get Signature

> **get** **indexBuffer**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`IndexInfo`](../../vertex-input-bundle/interfaces/IndexInfo.md)\>

Defined in: [src/geometry/abstract-indexed-geometry.ts:28](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-indexed-geometry.ts#L28)

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`IndexInfo`](../../vertex-input-bundle/interfaces/IndexInfo.md)\>

***

### indexCount

#### Get Signature

> **get** **indexCount**(): `number`

Defined in: [src/geometry/abstract-indexed-geometry.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-indexed-geometry.ts#L18)

##### Returns

`number`

***

### indexFormat

#### Get Signature

> **get** **indexFormat**(): `GPUIndexFormat`

Defined in: [src/geometry/abstract-indexed-geometry.ts:32](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-indexed-geometry.ts#L32)

##### Returns

`GPUIndexFormat`

***

### indices

#### Get Signature

> **get** **indices**(): `Uint16Array`\<`ArrayBufferLike`\> \| `Uint32Array`\<`ArrayBufferLike`\>

Defined in: [src/geometry/abstract-indexed-geometry.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-indexed-geometry.ts#L24)

##### Returns

`Uint16Array`\<`ArrayBufferLike`\> \| `Uint32Array`\<`ArrayBufferLike`\>

***

### initialized

#### Get Signature

> **get** **initialized**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:111](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L111)

##### Returns

`boolean`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`initialized`](../../abstract-geometry/classes/AbstractGeometry.md#initialized)

***

### isInstanced

#### Get Signature

> **get** **isInstanced**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:95](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L95)

是否通过实例缓冲扩展出多个实例。
几何体本身始终代表可共享的模型资产，因此默认 false；
实例化由"几何体 + 实例缓冲"的组合对象声明，而不是几何体自身。

##### Returns

`boolean`

是否通过实例缓冲扩展（实例绑定为 true；几何体本身默认为 false）

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`isInstanced`](../../abstract-geometry/classes/AbstractGeometry.md#isinstanced)

***

### isSkinned

#### Get Signature

> **get** **isSkinned**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:71](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L71)

是否为蒙皮网格几何体（携带骨骼索引/权重）

##### Returns

`boolean`

是否蒙皮网格（携带骨骼索引/权重）

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`isSkinned`](../../abstract-geometry/classes/AbstractGeometry.md#isskinned)

***

### morphTargetCount

#### Get Signature

> **get** **morphTargetCount**(): `number`

Defined in: [src/geometry/abstract-geometry.ts:100](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L100)

是否包含 morph target；非网格几何体固定为 0

##### Returns

`number`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`morphTargetCount`](../../abstract-geometry/classes/AbstractGeometry.md#morphtargetcount)

***

### name

#### Get Signature

> **get** **name**(): `string`

Defined in: [src/geometry/abstract-geometry.ts:107](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L107)

##### Returns

`string`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`name`](../../abstract-geometry/classes/AbstractGeometry.md#name)

***

### positions

#### Get Signature

> **get** **positions**(): `Float32Array`\<`ArrayBufferLike`\>

Defined in: [src/geometry/abstract-geometry.ts:113](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L113)

##### Returns

`Float32Array`\<`ArrayBufferLike`\>

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`positions`](../../abstract-geometry/classes/AbstractGeometry.md#positions)

***

### vertexBuffers

#### Get Signature

> **get** **vertexBuffers**(): [`VertexBuffer`](../../vertex-input-bundle/interfaces/VertexBuffer.md)[]

Defined in: [src/geometry/abstract-geometry.ts:115](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L115)

顶点缓冲列表（顺序与 getVertexBufferLayouts() 一致）

##### Returns

[`VertexBuffer`](../../vertex-input-bundle/interfaces/VertexBuffer.md)[]

顶点缓冲列表（顺序与 getVertexBufferLayouts() 一致）

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`vertexBuffers`](../../abstract-geometry/classes/AbstractGeometry.md#vertexbuffers)

***

### vertexCount

#### Get Signature

> **get** **vertexCount**(): `number`

Defined in: [src/geometry/abstract-geometry.ts:66](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L66)

顶点数

##### Returns

`number`

顶点数

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`vertexCount`](../../abstract-geometry/classes/AbstractGeometry.md#vertexcount)

## Methods

### applyMorphWeights()

> **applyMorphWeights**(`_weights`): `void`

Defined in: [src/geometry/abstract-geometry.ts:105](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L105)

应用 morph 权重；非网格几何体为空操作

#### Parameters

##### \_weights

`ArrayLike`\<`number`\>

#### Returns

`void`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`applyMorphWeights`](../../abstract-geometry/classes/AbstractGeometry.md#applymorphweights)

***

### clone()

> **clone**(): [`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md) \| `null`

Defined in: [src/geometry/abstract-geometry.ts:170](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L170)

创建可独立变形的几何体副本（morph 等实例级数据需要）。
默认不支持克隆，返回 null。

#### Returns

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md) \| `null`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`clone`](../../abstract-geometry/classes/AbstractGeometry.md#clone)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/geometry/abstract-geometry.ts:174](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L174)

#### Returns

`void`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`destroy`](../../abstract-geometry/classes/AbstractGeometry.md#destroy)

***

### gatherGPUBuffers()

> **gatherGPUBuffers**(`out`): `number`

Defined in: [src/geometry/abstract-geometry.ts:136](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L136)

把顶点 GPUBuffer 写入复用数组，避免每个 draw 生成临时对象/数组

#### Parameters

##### out

(`GPUBuffer` \| `undefined`)[]

#### Returns

`number`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`gatherGPUBuffers`](../../abstract-geometry/classes/AbstractGeometry.md#gathergpubuffers)

***

### getPipelineSignature()

> **getPipelineSignature**(): `string`

Defined in: [src/geometry/abstract-geometry.ts:123](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L123)

顶点输入布局签名，用于管线缓存键。
布局在 initWebGPUBuffers 之后不再变化，缓存可避免每帧每个 draw 重建字符串。

#### Returns

`string`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`getPipelineSignature`](../../abstract-geometry/classes/AbstractGeometry.md#getpipelinesignature)

***

### getVertexBufferLayouts()

> **getVertexBufferLayouts**(): `GPUVertexBufferLayout`[]

Defined in: [src/geometry/abstract-geometry.ts:162](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L162)

顶点缓冲布局（顺序与 gatherGPUBuffers() 一致）

#### Returns

`GPUVertexBufferLayout`[]

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`getVertexBufferLayouts`](../../abstract-geometry/classes/AbstractGeometry.md#getvertexbufferlayouts)

***

### initWebGPUBufferAsync()

> **initWebGPUBufferAsync**(): `void`

Defined in: [src/geometry/abstract-geometry.ts:145](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-geometry.ts#L145)

#### Returns

`void`

#### Inherited from

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`initWebGPUBufferAsync`](../../abstract-geometry/classes/AbstractGeometry.md#initwebgpubufferasync)

***

### initWebGPUBuffers()

> **initWebGPUBuffers**(): `void`

Defined in: [src/geometry/abstract-indexed-geometry.ts:36](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/geometry/abstract-indexed-geometry.ts#L36)

#### Returns

`void`

#### Overrides

[`AbstractGeometry`](../../abstract-geometry/classes/AbstractGeometry.md).[`initWebGPUBuffers`](../../abstract-geometry/classes/AbstractGeometry.md#initwebgpubuffers)
