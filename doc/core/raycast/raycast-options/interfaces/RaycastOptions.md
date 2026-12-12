[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/raycast/raycast-options](../README.md) / RaycastOptions

# Interface: RaycastOptions

Defined in: src/core/raycast/raycast-options.ts:27

射线查询选项。

## Remarks

全部字段可选，省略时按"精确 + 尊重 `pickable` + 使用空间索引"的默认行为执行。

## Properties

### componentTypes?

> `optional` **componentTypes?**: [`COMPONENT_TYPE`](../../../../constant/enumerations/COMPONENT_TYPE.md)[]

Defined in: src/core/raycast/raycast-options.ts:47

组件类型白名单（可选快捷过滤）。

不设置时**不按类型过滤**（所有 `GraphicComponent` 都参与），
自定义图形组件无需枚举扩展即可被查中。

***

### filter?

> `optional` **filter?**: (`component`) => `boolean`

Defined in: src/core/raycast/raycast-options.ts:49

追加谓词过滤（在其它候选条件之后执行）

#### Parameters

##### component

[`GraphicComponent`](../../../../graphic/graphic-component/classes/GraphicComponent.md)

#### Returns

`boolean`

***

### includeInstances?

> `optional` **includeInstances?**: `boolean`

Defined in: src/core/raycast/raycast-options.ts:51

是否逐实例判定并返回 `instanceIndex`（默认 `true`）

***

### lineRadius?

> `optional` **lineRadius?**: `number`

Defined in: src/core/raycast/raycast-options.ts:59

线段命中半径（世界单位）；省略时按 `screen` 换算，再退回世界单位默认值

***

### maxResults?

> `optional` **maxResults?**: `number`

Defined in: src/core/raycast/raycast-options.ts:55

结果数量上限（超出部分被截断，配合 `sortByDistance` 生效）

***

### pickableOnly?

> `optional` **pickableOnly?**: `boolean`

Defined in: src/core/raycast/raycast-options.ts:40

是否跳过 `pickable = false` 的组件与实体子树。

默认 `true`；置 `false` 可做"只查被隐藏的辅助物体"这类反向查询。

***

### pointRadius?

> `optional` **pointRadius?**: `number`

Defined in: src/core/raycast/raycast-options.ts:61

点命中半径（世界单位）；省略时同上

***

### precise?

> `optional` **precise?**: `boolean`

Defined in: src/core/raycast/raycast-options.ts:34

是否做几何级精确判定。

- `true`（默认）：按相交器逐图元判定；
- `false`：只做包围球判定（用于悬停预检等高频调用），结果必然带 `approximate = true`。

***

### screen?

> `optional` **screen?**: [`RayScreenContext`](RayScreenContext.md)

Defined in: src/core/raycast/raycast-options.ts:63

屏幕空间换算上下文（点 / 线需要；三角网格可省略）

***

### sortByDistance?

> `optional` **sortByDistance?**: `boolean`

Defined in: src/core/raycast/raycast-options.ts:57

是否按距离升序（默认 `true`）

***

### useSpatialIndex?

> `optional` **useSpatialIndex?**: `boolean`

Defined in: src/core/raycast/raycast-options.ts:53

有空间索引时是否用它做粗筛（默认 `true`）
