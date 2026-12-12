[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/shadow-task-collector](../README.md) / ShadowCasterItem

# Interface: ShadowCasterItem

Defined in: [src/core/render/shadow-task-collector.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L13)

阴影投射项（一个投射体及其几何 / 变换）。

## Properties

### dynamicOffset

> **dynamicOffset**: `number`

Defined in: [src/core/render/shadow-task-collector.ts:18](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L18)

***

### indexBuffer

> **indexBuffer**: `GPUBuffer`

Defined in: [src/core/render/shadow-task-collector.ts:15](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L15)

***

### indexCount

> **indexCount**: `number`

Defined in: [src/core/render/shadow-task-collector.ts:17](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L17)

***

### indexFormat

> **indexFormat**: `GPUIndexFormat`

Defined in: [src/core/render/shadow-task-collector.ts:16](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L16)

***

### instanceCount?

> `optional` **instanceCount?**: `number`

Defined in: [src/core/render/shadow-task-collector.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L26)

实例数量；普通网格与蒙皮网格为 1

***

### pipeline?

> `optional` **pipeline?**: `GPURenderPipeline`

Defined in: [src/core/render/shadow-task-collector.ts:20](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L20)

蒙皮网格专用管线；为空时使用 ShadowTask.pipeline

***

### skeletonBindGroup?

> `optional` **skeletonBindGroup?**: `GPUBindGroup`

Defined in: [src/core/render/shadow-task-collector.ts:22](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L22)

蒙皮网格骨骼 BindGroup（group 1）

***

### vertexBuffer

> **vertexBuffer**: `GPUBuffer`

Defined in: [src/core/render/shadow-task-collector.ts:14](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L14)

***

### vertexBuffers?

> `optional` **vertexBuffers?**: `GPUBuffer`[]

Defined in: [src/core/render/shadow-task-collector.ts:24](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L24)

蒙皮网格完整顶点缓冲（position/uv/normal/tangent/joints/weights）
