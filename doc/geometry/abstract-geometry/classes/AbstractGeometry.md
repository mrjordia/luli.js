[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [geometry/abstract-geometry](../README.md) / AbstractGeometry

# Abstract Class: AbstractGeometry

Defined in: [src/geometry/abstract-geometry.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L26)

抽象几何体：只描述顶点/索引数据与几何特征，不承载任何"每次绘制"的运行时状态。
实现 [RenderableGeometry](../../renderable-geometry/interfaces/RenderableGeometry.md)，可直接作为一次 draw 的顶点输入源；
实例化场景由"几何体 + 实例缓冲"的组合对象同样满足该契约，几何体因此保持可共享。

## Extended by

- [`AbstractIndexedGeometry`](../../abstract-indexed-geometry/classes/AbstractIndexedGeometry.md)
- [`BaseLineGeometry`](../../base-line-geometry/classes/BaseLineGeometry.md)
- [`BasePointsGeometry`](../../base-points-geometry/classes/BasePointsGeometry.md)

## Implements

- [`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md)

## Constructors

### Constructor

> **new AbstractGeometry**(`config?`): `AbstractGeometry`

Defined in: [src/geometry/abstract-geometry.ts:42](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L42)

#### Parameters

##### config?

`Partial`\<[`AbstractGeometryConfig`](../interfaces/AbstractGeometryConfig.md)\> = `{}`

#### Returns

`AbstractGeometry`

## Properties

### aabb

> `readonly` **aabb**: [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/geometry/abstract-geometry.ts:40](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L40)

本地模型轴对齐包围盒（用于阴影范围计算）

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`aabb`](../../renderable-geometry/interfaces/RenderableGeometry.md#aabb)

***

### boundingSphere

> `readonly` **boundingSphere**: [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/geometry/abstract-geometry.ts:30](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L30)

本地模型包围球（用于视锥剔除）

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`boundingSphere`](../../renderable-geometry/interfaces/RenderableGeometry.md#boundingsphere)

***

### id

> `readonly` **id**: `string`

Defined in: [src/geometry/abstract-geometry.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L27)

***

### instanceCount

> **instanceCount**: `number` = `1`

Defined in: [src/geometry/abstract-geometry.ts:28](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L28)

本次绘制的实例数；非实例化几何体为 1

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`instanceCount`](../../renderable-geometry/interfaces/RenderableGeometry.md#instancecount)

***

### POSITION\_LOCATION

> `readonly` `static` **POSITION\_LOCATION**: [`POSITION`](../../../constant/enumerations/VERTEX_ATTRIBUTE_LOCATION.md#position) = `VERTEX_ATTRIBUTE_LOCATION.POSITION`

Defined in: [src/geometry/abstract-geometry.ts:63](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L63)

***

### POSITION\_LOCATION\_KEY

> `readonly` `static` **POSITION\_LOCATION\_KEY**: `"positionLocation"` = `'positionLocation'`

Defined in: [src/geometry/abstract-geometry.ts:64](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L64)

## Accessors

### hasInstanceColor

#### Get Signature

> **get** **hasInstanceColor**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:86](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L86)

是否携带每实例颜色；几何体本身不承载实例状态，固定为 false

##### Returns

`boolean`

是否携带每实例颜色（决定 USE_INSTANCE_COLOR 编译开关与实例布局 stride）

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`hasInstanceColor`](../../renderable-geometry/interfaces/RenderableGeometry.md#hasinstancecolor)

***

### hasTangents

#### Get Signature

> **get** **hasTangents**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:76](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L76)

是否携带切线数据；非网格几何体固定为 false（网格几何体按实际数据覆盖）

##### Returns

`boolean`

是否携带切线数据（决定 USE_TANGENT 编译开关）

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`hasTangents`](../../renderable-geometry/interfaces/RenderableGeometry.md#hastangents)

***

### hasVertexColors

#### Get Signature

> **get** **hasVertexColors**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:81](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L81)

是否携带每顶点颜色；非网格几何体固定为 false（网格几何体按实际数据覆盖）

##### Returns

`boolean`

是否携带每顶点颜色（与 `USE_VERTEX_COLOR` 编译开关对应）。
语义：线性值，rgb 与材质 albedo 相乘；alpha 是否参与由材质开关决定。

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`hasVertexColors`](../../renderable-geometry/interfaces/RenderableGeometry.md#hasvertexcolors)

***

### initialized

#### Get Signature

> **get** **initialized**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:111](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L111)

##### Returns

`boolean`

***

### isInstanced

#### Get Signature

> **get** **isInstanced**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:95](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L95)

是否通过实例缓冲扩展出多个实例。
几何体本身始终代表可共享的模型资产，因此默认 false；
实例化由"几何体 + 实例缓冲"的组合对象声明，而不是几何体自身。

##### Returns

`boolean`

是否通过实例缓冲扩展（实例绑定为 true；几何体本身默认为 false）

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`isInstanced`](../../renderable-geometry/interfaces/RenderableGeometry.md#isinstanced)

***

### isSkinned

#### Get Signature

> **get** **isSkinned**(): `boolean`

Defined in: [src/geometry/abstract-geometry.ts:71](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L71)

是否为蒙皮网格几何体（携带骨骼索引/权重）

##### Returns

`boolean`

是否蒙皮网格（携带骨骼索引/权重）

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`isSkinned`](../../renderable-geometry/interfaces/RenderableGeometry.md#isskinned)

***

### morphTargetCount

#### Get Signature

> **get** **morphTargetCount**(): `number`

Defined in: [src/geometry/abstract-geometry.ts:100](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L100)

是否包含 morph target；非网格几何体固定为 0

##### Returns

`number`

***

### name

#### Get Signature

> **get** **name**(): `string`

Defined in: [src/geometry/abstract-geometry.ts:107](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L107)

##### Returns

`string`

***

### positions

#### Get Signature

> **get** **positions**(): `Float32Array`\<`ArrayBufferLike`\>

Defined in: [src/geometry/abstract-geometry.ts:113](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L113)

##### Returns

`Float32Array`\<`ArrayBufferLike`\>

***

### vertexBuffers

#### Get Signature

> **get** **vertexBuffers**(): [`VertexBuffer`](../../vertex-input-bundle/interfaces/VertexBuffer.md)[]

Defined in: [src/geometry/abstract-geometry.ts:115](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L115)

顶点缓冲列表（顺序与 getVertexBufferLayouts() 一致）

##### Returns

[`VertexBuffer`](../../vertex-input-bundle/interfaces/VertexBuffer.md)[]

顶点缓冲列表（顺序与 getVertexBufferLayouts() 一致）

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`vertexBuffers`](../../renderable-geometry/interfaces/RenderableGeometry.md#vertexbuffers)

***

### vertexCount

#### Get Signature

> **get** **vertexCount**(): `number`

Defined in: [src/geometry/abstract-geometry.ts:66](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L66)

顶点数

##### Returns

`number`

顶点数

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`vertexCount`](../../renderable-geometry/interfaces/RenderableGeometry.md#vertexcount)

## Methods

### applyMorphWeights()

> **applyMorphWeights**(`_weights`): `void`

Defined in: [src/geometry/abstract-geometry.ts:105](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L105)

应用 morph 权重；非网格几何体为空操作

#### Parameters

##### \_weights

`ArrayLike`\<`number`\>

#### Returns

`void`

***

### clone()

> **clone**(): `AbstractGeometry` \| `null`

Defined in: [src/geometry/abstract-geometry.ts:170](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L170)

创建可独立变形的几何体副本（morph 等实例级数据需要）。
默认不支持克隆，返回 null。

#### Returns

`AbstractGeometry` \| `null`

***

### destroy()

> **destroy**(): `void`

Defined in: [src/geometry/abstract-geometry.ts:174](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L174)

#### Returns

`void`

***

### gatherGPUBuffers()

> **gatherGPUBuffers**(`out`): `number`

Defined in: [src/geometry/abstract-geometry.ts:136](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L136)

把顶点 GPUBuffer 写入复用数组，避免每个 draw 生成临时对象/数组

#### Parameters

##### out

(`GPUBuffer` \| `undefined`)[]

#### Returns

`number`

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`gatherGPUBuffers`](../../renderable-geometry/interfaces/RenderableGeometry.md#gathergpubuffers)

***

### getPipelineSignature()

> **getPipelineSignature**(): `string`

Defined in: [src/geometry/abstract-geometry.ts:123](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L123)

顶点输入布局签名，用于管线缓存键。
布局在 initWebGPUBuffers 之后不再变化，缓存可避免每帧每个 draw 重建字符串。

#### Returns

`string`

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`getPipelineSignature`](../../renderable-geometry/interfaces/RenderableGeometry.md#getpipelinesignature)

***

### getVertexBufferLayouts()

> **getVertexBufferLayouts**(): `GPUVertexBufferLayout`[]

Defined in: [src/geometry/abstract-geometry.ts:162](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L162)

顶点缓冲布局（顺序与 gatherGPUBuffers() 一致）

#### Returns

`GPUVertexBufferLayout`[]

#### Implementation of

[`RenderableGeometry`](../../renderable-geometry/interfaces/RenderableGeometry.md).[`getVertexBufferLayouts`](../../renderable-geometry/interfaces/RenderableGeometry.md#getvertexbufferlayouts)

***

### initWebGPUBufferAsync()

> **initWebGPUBufferAsync**(): `void`

Defined in: [src/geometry/abstract-geometry.ts:145](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L145)

#### Returns

`void`

***

### initWebGPUBuffers()

> **initWebGPUBuffers**(): `void`

Defined in: [src/geometry/abstract-geometry.ts:149](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/abstract-geometry.ts#L149)

#### Returns

`void`
