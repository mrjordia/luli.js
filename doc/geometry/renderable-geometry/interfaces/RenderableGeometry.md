[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [geometry/renderable-geometry](../README.md) / RenderableGeometry

# Interface: RenderableGeometry

Defined in: [src/geometry/renderable-geometry.ts:24](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L24)

一次绘制所需的顶点输入契约。

设计目的：
 - 让管线创建 / 绘制提交 / 阴影编译等通用路径只依赖"顶点输入"这一件事，
   而不是具体的几何子类；
 - 几何体（`AbstractGeometry`）与"几何体 + 实例缓冲"的组合（实例绑定）
   都满足该契约，从而在保持几何体可共享的前提下支持实例渲染。

不变量：
 - `boundingSphere` / `aabb` 始终表示**本地模型包围体**；实例批的聚合包围体
   属于组件侧（`GraphicComponent.localBoundingSphere` / `localAabb`），不得写回几何体；
 - `instanceCount` 表示"本次绘制产生的实例数"，非实例化几何体固定为 1；
 - 索引相关成员是可选的：`BasePointsGeometry` / `BaseLineGeometry` 等非索引几何体
   没有索引缓冲，读取前必须判空；
 - `getVertexBufferLayouts()` 与 `gatherGPUBuffers()` 的槽位顺序必须严格一致。

## Properties

### aabb

> `readonly` **aabb**: [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/geometry/renderable-geometry.ts:28](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L28)

本地模型轴对齐包围盒（用于阴影范围计算）

***

### boundingSphere

> `readonly` **boundingSphere**: [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/geometry/renderable-geometry.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L26)

本地模型包围球（用于视锥剔除）

***

### hasInstanceColor

> `readonly` **hasInstanceColor**: `boolean`

Defined in: [src/geometry/renderable-geometry.ts:47](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L47)

是否携带每实例颜色（决定 USE_INSTANCE_COLOR 编译开关与实例布局 stride）

***

### hasTangents

> `readonly` **hasTangents**: `boolean`

Defined in: [src/geometry/renderable-geometry.ts:40](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L40)

是否携带切线数据（决定 USE_TANGENT 编译开关）

***

### hasUv2?

> `readonly` `optional` **hasUv2?**: `boolean`

Defined in: [src/geometry/renderable-geometry.ts:53](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L53)

可选：只有需要 lightmap 的几何体会提供；材质在 `hasUv2 === true` 时才生成
`USE_UV2` 变体，否则 lightmap 复用第一套 UV。

***

### hasVertexColors

> `readonly` **hasVertexColors**: `boolean`

Defined in: [src/geometry/renderable-geometry.ts:45](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L45)

是否携带每顶点颜色（与 `USE_VERTEX_COLOR` 编译开关对应）。
语义：线性值，rgb 与材质 albedo 相乘；alpha 是否参与由材质开关决定。

***

### indexBuffer?

> `readonly` `optional` **indexBuffer?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`IndexInfo`](../../vertex-input-bundle/interfaces/IndexInfo.md)\>

Defined in: [src/geometry/renderable-geometry.ts:61](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L61)

索引缓冲信息；非索引几何体为 undefined

***

### indexCount?

> `readonly` `optional` **indexCount?**: `number`

Defined in: [src/geometry/renderable-geometry.ts:63](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L63)

索引数量；非索引几何体为 undefined

***

### indexFormat?

> `readonly` `optional` **indexFormat?**: `GPUIndexFormat`

Defined in: [src/geometry/renderable-geometry.ts:65](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L65)

索引格式；非索引几何体为 undefined

***

### instanceColorSpace?

> `readonly` `optional` **instanceColorSpace?**: [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/geometry/renderable-geometry.ts:55](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L55)

每实例颜色的输入空间；省略按 SRGB 处理。

***

### instanceCount

> `readonly` **instanceCount**: `number`

Defined in: [src/geometry/renderable-geometry.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L33)

本次绘制的实例数；非实例化几何体为 1

***

### isInstanced

> `readonly` **isInstanced**: `boolean`

Defined in: [src/geometry/renderable-geometry.ts:38](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L38)

是否通过实例缓冲扩展（实例绑定为 true；几何体本身默认为 false）

***

### isSkinned

> `readonly` **isSkinned**: `boolean`

Defined in: [src/geometry/renderable-geometry.ts:36](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L36)

是否蒙皮网格（携带骨骼索引/权重）

***

### vertexBuffers

> `readonly` **vertexBuffers**: [`VertexBuffer`](../../vertex-input-bundle/interfaces/VertexBuffer.md)[]

Defined in: [src/geometry/renderable-geometry.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L58)

顶点缓冲列表（顺序与 getVertexBufferLayouts() 一致）

***

### vertexCount

> `readonly` **vertexCount**: `number`

Defined in: [src/geometry/renderable-geometry.ts:31](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L31)

顶点数

## Methods

### gatherGPUBuffers()

> **gatherGPUBuffers**(`out`): `number`

Defined in: [src/geometry/renderable-geometry.ts:74](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L74)

把顶点 GPUBuffer 写入复用数组，返回有效槽位数量

#### Parameters

##### out

(`GPUBuffer` \| `undefined`)[]

#### Returns

`number`

***

### getPipelineSignature()

> **getPipelineSignature**(): `string`

Defined in: [src/geometry/renderable-geometry.ts:68](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L68)

顶点布局签名，参与渲染管线缓存键

#### Returns

`string`

***

### getVertexBufferLayouts()

> **getVertexBufferLayouts**(): `GPUVertexBufferLayout`[]

Defined in: [src/geometry/renderable-geometry.ts:71](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/geometry/renderable-geometry.ts#L71)

顶点缓冲布局（顺序与 gatherGPUBuffers() 一致）

#### Returns

`GPUVertexBufferLayout`[]
