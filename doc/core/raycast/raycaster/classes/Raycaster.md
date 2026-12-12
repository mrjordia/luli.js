[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/raycast/raycaster](../README.md) / Raycaster

# Class: Raycaster

Defined in: src/core/raycast/raycaster.ts:61

射线查询器：把"世界射线"变成"最近命中 / 全部命中"。

## Remarks

职责严格限定为**编排**，不含任何具体图元的判定知识：

1. 粗相位（`BroadPhase`）：空间索引或场景树遍历产出候选；
2. 候选过滤：`entity.enabled` / `component.enabled` / `pickable` / 类型白名单 / 谓词；
3. 粗筛：组件级聚合包围球（实例批用批级聚合球）；
4. 实例枚举：`instanceBuffer` 逐实例构造世界矩阵（非实例只跑一次）；
5. 窄相位：按 `组件钩子 → 几何钩子 → 注册表（组件类型 → 几何类型 → 图元拓扑）`
   解析出 `RayIntersector`，全部未命中时落到包围体兜底（`approximate = true`）。

空间约定见 [RayIntersectContext](../../ray-intersector/interfaces/RayIntersectContext.md)：窄相位在**模型空间**判定，
且模型射线的方向**不归一化**，因此 `t` 与世界空间数值一致、可直接比较距离。

本实例持有复用的 scratch 与解析缓存，**不可重入**：`RayIntersector.intersect` 内
不得回调同一 `Raycaster`。返回的 `RayHit` 是新建对象，可安全长期持有。

## Constructors

### Constructor

> **new Raycaster**(`scene`, `options?`, `registry?`): `Raycaster`

Defined in: src/core/raycast/raycaster.ts:96

#### Parameters

##### scene

[`Scene`](../../../scene/classes/Scene.md)

查询所属场景（粗相位与实体树来源）

##### options?

[`RaycastOptions`](../../raycast-options/interfaces/RaycastOptions.md) = `{}`

默认查询选项（可被单次调用覆盖）

##### registry?

[`IntersectorRegistry`](../../intersector-registry/classes/IntersectorRegistry.md)

相交器注册表；省略时使用 `IntersectorRegistry.createDefault()`

#### Returns

`Raycaster`

## Properties

### intersectors

> `readonly` **intersectors**: [`IntersectorRegistry`](../../intersector-registry/classes/IntersectorRegistry.md)

Defined in: src/core/raycast/raycaster.ts:66

相交器注册表（实例级扩展点）

## Methods

### destroy()

> **destroy**(): `void`

Defined in: src/core/raycast/raycaster.ts:227

释放内部缓存（不会销毁场景或组件）

#### Returns

`void`

***

### intersectComponent()

> **intersectComponent**(`component`, `ray`, `options?`): [`RayHit`](../../ray-hit/interfaces/RayHit.md) \| `null`

Defined in: src/core/raycast/raycaster.ts:197

对单个组件做窄相位判定（**不做** `pickable` / 可见性过滤）。

#### Parameters

##### component

[`GraphicComponent`](../../../../graphic/graphic-component/classes/GraphicComponent.md)

目标图形组件

##### ray

[`Ray`](../../../../math/ray/classes/Ray.md)

世界空间射线

##### options?

[`RaycastOptions`](../../raycast-options/interfaces/RaycastOptions.md)

选项覆盖

#### Returns

[`RayHit`](../../ray-hit/interfaces/RayHit.md) \| `null`

命中；未命中返回 `null`

***

### pick()

> **pick**(`ray`, `options?`): [`RayHit`](../../ray-hit/interfaces/RayHit.md) \| `null`

Defined in: src/core/raycast/raycaster.ts:124

查询最近的一次命中。

#### Parameters

##### ray

[`Ray`](../../../../math/ray/classes/Ray.md)

世界空间射线（`direction` 应为单位向量，`tMin / tMax` 生效）

##### options?

[`RaycastOptions`](../../raycast-options/interfaces/RaycastOptions.md)

本次调用的选项覆盖

#### Returns

[`RayHit`](../../ray-hit/interfaces/RayHit.md) \| `null`

最近命中；未命中返回 `null`

***

### pickAll()

> **pickAll**(`ray`, `options?`, `out?`): [`RayHit`](../../ray-hit/interfaces/RayHit.md)[]

Defined in: src/core/raycast/raycaster.ts:159

查询全部命中（默认按距离升序，可截断）。

#### Parameters

##### ray

[`Ray`](../../../../math/ray/classes/Ray.md)

世界空间射线

##### options?

[`RaycastOptions`](../../raycast-options/interfaces/RaycastOptions.md)

本次调用的选项覆盖（`maxResults` / `sortByDistance` 生效于此）

##### out?

[`RayHit`](../../ray-hit/interfaces/RayHit.md)[] = `[]`

结果数组；省略时新建

#### Returns

[`RayHit`](../../ray-hit/interfaces/RayHit.md)[]

命中数组（即 `out`）

***

### setOptions()

> **setOptions**(`options`): `this`

Defined in: src/core/raycast/raycaster.ts:221

修改默认选项（影响后续所有调用）。

#### Parameters

##### options

`Partial`\<[`RaycastOptions`](../../raycast-options/interfaces/RaycastOptions.md)\>

选项增量

#### Returns

`this`

自身，支持链式调用
