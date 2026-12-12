[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/render-command](../README.md) / DrawCommand

# Interface: DrawCommand

Defined in: [src/core/render/render-command.ts:43](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L43)

绘制命令：几何 + 材质 + 变换 + 相机 / 灯光系统，供队列排序后编码为 draw。

## Properties

### cameraSystem

> **cameraSystem**: [`CameraSystem`](../../../system/camera-system/classes/CameraSystem.md)

Defined in: [src/core/render/render-command.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L57)

***

### geometry

> **geometry**: [`RenderableGeometry`](../../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

Defined in: [src/core/render/render-command.ts:54](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L54)

***

### lightSystem

> **lightSystem**: [`LightSystem`](../../../system/light-system/classes/LightSystem.md)

Defined in: [src/core/render/render-command.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L58)

***

### material

> **material**: [`AbstractMaterial`](../../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/core/render/render-command.ts:55](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L55)

***

### objectData

> **objectData**: [`ObjectData`](../../../system/object-data/classes/ObjectData.md)

Defined in: [src/core/render/render-command.ts:56](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L56)

***

### passPriority

> **passPriority**: [`PASS_PRIORITY`](../../../../constant/enumerations/PASS_PRIORITY.md)

Defined in: [src/core/render/render-command.ts:45](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L45)

***

### renderingGroupId

> **renderingGroupId**: `number`

Defined in: [src/core/render/render-command.ts:46](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L46)

***

### sortOrder?

> `optional` **sortOrder?**: `number`

Defined in: [src/core/render/render-command.ts:52](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L52)

绘制顺序（= 组件 renderOrder + 材质 renderOrder）。
作为排序的首关键字，用于多趟绘制（模板 mask → 封口 → 正常物体）；
缺省/0 时与旧排序完全一致。

***

### type

> **type**: [`DRAW`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#draw) \| [`DRAW_INDEXED`](../../../../constant/enumerations/RENDER_COMMAND_TYPE.md#draw_indexed)

Defined in: [src/core/render/render-command.ts:44](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L44)

***

### viewport

> **viewport**: [`Viewport`](../../../viewport/classes/Viewport.md)

Defined in: [src/core/render/render-command.ts:59](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L59)

***

### viewZ

> **viewZ**: `number`

Defined in: [src/core/render/render-command.ts:53](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L53)

***

### worldMatrix

> **worldMatrix**: [`Matrix44`](../../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/core/render/render-command.ts:60](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/render-command.ts#L60)
