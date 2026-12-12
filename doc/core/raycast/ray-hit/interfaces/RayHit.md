[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/raycast/ray-hit](../README.md) / RayHit

# Interface: RayHit

Defined in: src/core/raycast/ray-hit.ts:16

一次射线命中的完整描述。

## Remarks

`point` 在创建时分配、可安全长期持有（`pick()` / `pickAll()` 返回的对象不会在后续查询中被复用）；
`normal` 仅在相交器能提供时存在（三角形网格与解析体），包围体兜底时为 `undefined`。

`approximate` 是可信度标记：为 `true` 表示命中位置并非几何级精确，来源包括
包围体兜底、蒙皮 bind-pose 姿态、morph 目标、GPU 粒子聚合包围球。

## Properties

### approximate?

> `optional` **approximate?**: `boolean`

Defined in: src/core/raycast/ray-hit.ts:37

近似命中（包围体兜底 / 蒙皮 bind-pose / morph / GPU 粒子聚合）

***

### component

> **component**: [`GraphicComponent`](../../../../graphic/graphic-component/classes/GraphicComponent.md)

Defined in: src/core/raycast/ray-hit.ts:20

命中的图形组件

***

### data?

> `optional` **data?**: `unknown`

Defined in: src/core/raycast/ray-hit.ts:39

相交器自定义负载（重心坐标、UV 等），生命周期同 `point`

***

### distance

> **distance**: `number`

Defined in: src/core/raycast/ray-hit.ts:22

世界空间沿射线距离（同时是射线参数 `t`）

***

### entity

> **entity**: [`Entity`](../../../entity/classes/Entity.md)

Defined in: src/core/raycast/ray-hit.ts:18

命中的实体

***

### instanceIndex?

> `optional` **instanceIndex?**: `number`

Defined in: src/core/raycast/ray-hit.ts:33

实例下标。

实例批（`InstancedMeshComponent`）为批内实例序号；billboard 点（`PointsGeometry`）为点序号；
其余情况为 `undefined`。

***

### normal?

> `optional` **normal?**: [`Vector3`](../../../../math/vector3/classes/Vector3.md)

Defined in: src/core/raycast/ray-hit.ts:26

世界空间命中法线（朝向射线起点；仅几何级命中提供）

***

### point

> **point**: [`Vector3`](../../../../math/vector3/classes/Vector3.md)

Defined in: src/core/raycast/ray-hit.ts:24

世界空间命中点

***

### primitiveIndex?

> `optional` **primitiveIndex?**: `number`

Defined in: src/core/raycast/ray-hit.ts:35

图元下标：三角序号 / 线段序号 / 顶点序号，含义由相交器定义
