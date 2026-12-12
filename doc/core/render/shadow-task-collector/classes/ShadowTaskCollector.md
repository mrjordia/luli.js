[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/render/shadow-task-collector](../README.md) / ShadowTaskCollector

# Class: ShadowTaskCollector

Defined in: [src/core/render/shadow-task-collector.ts:55](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L55)

阴影任务收集器：跨视口收集、编译与去重阴影任务（按视口隔离，避免重复渲染）。

## Constructors

### Constructor

> **new ShadowTaskCollector**(): `ShadowTaskCollector`

#### Returns

`ShadowTaskCollector`

## Methods

### add()

> `static` **add**(`task`): `void`

Defined in: [src/core/render/shadow-task-collector.ts:62](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L62)

#### Parameters

##### task

[`ShadowTask`](../interfaces/ShadowTask.md)

#### Returns

`void`

***

### beginFrame()

> `static` **beginFrame**(): `void`

Defined in: [src/core/render/shadow-task-collector.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L58)

#### Returns

`void`

***

### compileAll()

> `static` **compileAll**(`queue`, `viewportId?`): `void`

Defined in: [src/core/render/shadow-task-collector.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L82)

把阴影任务编译进命令队列。

#### Parameters

##### queue

[`RenderCommandQueue`](../../render-command-queue/classes/RenderCommandQueue.md)

##### viewportId?

`string`

传入时只编译该视口的任务（多视口正确性依赖此过滤）

#### Returns

`void`

***

### endFrame()

> `static` **endFrame**(): `void`

Defined in: [src/core/render/shadow-task-collector.ts:126](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L126)

#### Returns

`void`

***

### hasTasks()

> `static` **hasTasks**(`viewportId?`): `boolean`

Defined in: [src/core/render/shadow-task-collector.ts:73](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/render/shadow-task-collector.ts#L73)

是否收集到任务；传入 viewportId 时只统计该视口的任务

#### Parameters

##### viewportId?

`string`

#### Returns

`boolean`
