[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/system/render-item](../README.md) / RenderItem

# Interface: RenderItem

Defined in: [src/core/system/render-item.ts:16](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L16)

一次绘制的描述（`RenderSystem` 产出 → `RenderCommandQueue` 消费）。

排序口径以队列为准，见 `RenderCommandQueue._compareDrawCommands`：
`renderingGroupId` → 混合桶 → `sortOrder` → `viewZ`。

这里**不预计算 `sortKey`**：队列从不读取它（历史遗留死路径），
而每个渲染项每帧构造一个 `bigint` 纯属分配开销。

## Properties

### geometry

> **geometry**: [`RenderableGeometry`](../../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

Defined in: [src/core/system/render-item.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L18)

可渲染几何体。

***

### material

> **material**: [`AbstractMaterial`](../../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/core/system/render-item.ts:20](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L20)

材质。

***

### objectData

> **objectData**: [`ObjectData`](../../object-data/classes/ObjectData.md)

Defined in: [src/core/system/render-item.ts:30](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L30)

对象的绑定数据（变换 UBO / BindGroup 等）。

***

### renderingGroupId?

> `optional` **renderingGroupId?**: `number`

Defined in: [src/core/system/render-item.ts:28](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L28)

渲染组 id（用于分组渲染）。

***

### sortOrder

> **sortOrder**: `number`

Defined in: [src/core/system/render-item.ts:26](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L26)

绘制顺序 = 组件 renderOrder + 材质 renderOrder（排序首关键字）。

***

### viewZ

> **viewZ**: `number`

Defined in: [src/core/system/render-item.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L24)

视图空间 Z（用于透明排序）。

***

### worldMatrix

> **worldMatrix**: [`Matrix44`](../../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/core/system/render-item.ts:22](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/render-item.ts#L22)

世界矩阵。
