[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/engine](../README.md) / Engine

# Class: Engine

Defined in: [src/core/engine.ts:182](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L182)

WebGPU 渲染引擎入口（单例）。

## Remarks

通过 [Engine.Create](#create) 异步创建；负责 GPU 设备 / 适配器生命周期、视口管理、
多视口共享 HDR 场景目标调度、颜色管理解析与每帧驱动（`start` / `stop`）。
同一时刻仅存在一个实例；设备丢失会自动重建并恢复视口。

## Example

```ts
const engine = await Engine.Create({ renderer: { canvas } });
engine.addViewport({ x: 0, y: 0, width: canvas.clientWidth, height: canvas.clientHeight, scene, camera });
engine.start();
```

## Properties

### id

> `readonly` **id**: `string`

Defined in: [src/core/engine.ts:230](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L230)

***

### renderer

> `readonly` **renderer**: [`Renderer`](../../renderer/classes/Renderer.md)

Defined in: [src/core/engine.ts:187](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L187)

***

### onDeviceLost

> `static` **onDeviceLost**: (() => `void`) \| `null` = `null`

Defined in: [src/core/engine.ts:228](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L228)

***

### onDeviceRestored

> `static` **onDeviceRestored**: (() => `void`) \| `null` = `null`

Defined in: [src/core/engine.ts:229](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L229)

## Accessors

### canvasGroup

#### Get Signature

> **get** **canvasGroup**(): [`CanvasGroupStatus`](../../render/canvas-group/interfaces/CanvasGroupStatus.md)

Defined in: [src/core/engine.ts:850](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L850)

Canvas 组状态快照（只读诊断）。

这里暴露 `shared` / 尺寸 / `revision` / 参与者数量等生命周期信息。

##### Returns

[`CanvasGroupStatus`](../../render/canvas-group/interfaces/CanvasGroupStatus.md)

***

### clock

#### Get Signature

> **get** **clock**(): `Readonly`\<*typeof* `this._clock`\>

Defined in: [src/core/engine.ts:812](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L812)

##### Returns

`Readonly`\<*typeof* `this._clock`\>

***

### colorManagement

#### Get Signature

> **get** **colorManagement**(): [`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

Defined in: [src/core/engine.ts:818](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L818)

已解析的颜色管理配置（实际生效模式）

##### Returns

[`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

***

### frameGraphStats

#### Get Signature

> **get** **frameGraphStats**(): [`FrameGraphStatsSnapshot`](../../frame-graph/frame-graph-stats/interfaces/FrameGraphStatsSnapshot.md)

Defined in: [src/core/engine.ts:893](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L893)

Frame Graph 统计快照（只读，多视口合并）。

来自各视口的 `PostChainPass`：每 Pass 的 GPU/CPU 毫秒、带宽估算、
执行/跳过数量、瞬态逻辑/物理字节与别名节省。

无后处理链时返回空快照（`passes` 为空、`gpuTiming` 为 false）。

##### Returns

[`FrameGraphStatsSnapshot`](../../frame-graph/frame-graph-stats/interfaces/FrameGraphStatsSnapshot.md)

***

### frameHookStats

#### Get Signature

> **get** **frameHookStats**(): [`HookStatsSnapshot`](../../hook/hook-stats/interfaces/HookStatsSnapshot.md)

Defined in: [src/core/engine.ts:646](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L646)

引擎级钩子运行统计快照。

##### Remarks

计数始终维护；耗时字段仅在 `Stats` 开启或对应钩子设置了慢钩子阈值时更新。

##### Returns

[`HookStatsSnapshot`](../../hook/hook-stats/interfaces/HookStatsSnapshot.md)

注册项总数、启用数、累计执行 / 抛错 / 跳过次数与逐项明细

***

### frameId

#### Get Signature

> **get** **frameId**(): `number`

Defined in: [src/core/engine.ts:822](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L822)

当前渲染帧号，用于跨 Viewport 去重

##### Returns

`number`

***

### isRunning

#### Get Signature

> **get** **isRunning**(): `boolean`

Defined in: [src/core/engine.ts:811](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L811)

##### Returns

`boolean`

***

### limits

#### Get Signature

> **get** **limits**(): `Readonly`\<[`EngineLimits`](../interfaces/EngineLimits.md)\>

Defined in: [src/core/engine.ts:814](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L814)

当前生效的运行时限额（只读快照）

##### Returns

`Readonly`\<[`EngineLimits`](../interfaces/EngineLimits.md)\>

***

### multiviewConfig

#### Get Signature

> **get** **multiviewConfig**(): [`ResolvedMultiviewConfig`](../../render/multiview-config/type-aliases/ResolvedMultiviewConfig.md)

Defined in: [src/core/engine.ts:843](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L843)

多视口资源策略（组级，已解析/只读）。

决定是否尝试共享 Canvas 级 HDR 场景目标；实际结果见 `multiviewPlan`。

##### Returns

[`ResolvedMultiviewConfig`](../../render/multiview-config/type-aliases/ResolvedMultiviewConfig.md)

***

### multiviewPlan

#### Get Signature

> **get** **multiviewPlan**(): [`MultiviewPlan`](../../render/multiview-plan/interfaces/MultiviewPlan.md) \| `null`

Defined in: [src/core/engine.ts:831](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L831)

最近一次多视口计划（只读诊断）。

- 计划由 `computeMultiviewPlan()` 纯函数产出，`AUTO` 决策与既有行为一致；
- 可用于排查「为什么没有共享」「谁负责最终输出」「每个视口走哪条路径」；
- `null` 表示尚未渲染过任何一帧。

##### Returns

[`MultiviewPlan`](../../render/multiview-plan/interfaces/MultiviewPlan.md) \| `null`

***

### multiviewStats

#### Get Signature

> **get** **multiviewStats**(): [`MultiviewStats`](../interfaces/MultiviewStats.md)

Defined in: [src/core/engine.ts:858](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L858)

多视口诊断统计（只读快照）。

包含：`sharedGroupId`、回退原因、颜色作用域、参与者、Presenter、
共享目标 `revision` 与显存估算、计划器运行/缓存命中次数。

##### Returns

[`MultiviewStats`](../interfaces/MultiviewStats.md)

***

### requestedColorManagement

#### Get Signature

> **get** **requestedColorManagement**(): [`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

Defined in: [src/core/engine.ts:820](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L820)

调用方请求的颜色管理配置（可能为 AUTO/HDR）

##### Returns

[`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

***

### adapter

#### Get Signature

> **get** `static` **adapter**(): `GPUAdapter`

Defined in: [src/core/engine.ts:424](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L424)

##### Returns

`GPUAdapter`

***

### device

#### Get Signature

> **get** `static` **device**(): `GPUDevice`

Defined in: [src/core/engine.ts:429](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L429)

##### Returns

`GPUDevice`

***

### instance

#### Get Signature

> **get** `static` **instance**(): `Engine`

Defined in: [src/core/engine.ts:419](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L419)

##### Returns

`Engine`

## Methods

### addHook()

> **addHook**(`options`): [`HookHandle`](../../hook/hook-registry/interfaces/HookHandle.md)

Defined in: [src/core/engine.ts:616](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L616)

注册引擎级生命周期钩子。

#### Parameters

##### options

[`HookOptions`](../../hook/hook-registry/interfaces/HookOptions.md)

相位、相位内顺序、名称、启用状态与回调

#### Returns

[`HookHandle`](../../hook/hook-registry/interfaces/HookHandle.md)

钩子句柄；可运行时切换 `enabled`，或调用 `dispose()` 注销

#### Remarks

仅接受 `FRAME_BEGIN` / `FRAME_END` 相位，每帧各派发一次；
需要访问具体视口时请改用 `Viewport.addHook`。

设备丢失恢复时钩子定义会自动重放到新引擎实例；回调应通过 `HookContext`
访问引擎与视口，不要捕获注册时的实例引用。

#### Throws

传入视口级相位时抛出

***

### addViewport()

> **addViewport**(`viewportConfig`): [`Viewport`](../../viewport/classes/Viewport.md)

Defined in: [src/core/engine.ts:573](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L573)

#### Parameters

##### viewportConfig

[`ViewportConfig`](../../viewport/interfaces/ViewportConfig.md)

#### Returns

[`Viewport`](../../viewport/classes/Viewport.md)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/core/engine.ts:773](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L773)

#### Returns

`void`

***

### getViewportPlan()

> **getViewportPlan**(`viewportId`): [`RenderViewPlan`](../../render/multiview-plan/interfaces/RenderViewPlan.md) \| `null`

Defined in: [src/core/engine.ts:834](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L834)

某个视口在当前计划中的条目（不存在时返回 null）。

#### Parameters

##### viewportId

`string`

#### Returns

[`RenderViewPlan`](../../render/multiview-plan/interfaces/RenderViewPlan.md) \| `null`

***

### getViewports()

> **getViewports**(`out`): readonly [`Viewport`](../../viewport/classes/Viewport.md)[]

Defined in: [src/core/engine.ts:450](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L450)

#### Parameters

##### out

[`Viewport`](../../viewport/classes/Viewport.md)[]

#### Returns

readonly [`Viewport`](../../viewport/classes/Viewport.md)[]

***

### releaseGPUResources()

> **releaseGPUResources**(): `void`

Defined in: [src/core/engine.ts:796](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L796)

#### Returns

`void`

***

### removeViewport()

> **removeViewport**(`viewport`): `void`

Defined in: [src/core/engine.ts:593](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L593)

#### Parameters

##### viewport

[`Viewport`](../../viewport/classes/Viewport.md)

#### Returns

`void`

***

### setPixelRatio()

> **setPixelRatio**(`ratio`): `void`

Defined in: [src/core/engine.ts:461](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L461)

#### Parameters

##### ratio

`number`

#### Returns

`void`

***

### setSize()

> **setSize**(`width`, `height`): `void`

Defined in: [src/core/engine.ts:456](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L456)

#### Parameters

##### width

`number`

##### height

`number`

#### Returns

`void`

***

### start()

> **start**(): `void`

Defined in: [src/core/engine.ts:675](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L675)

#### Returns

`void`

***

### stop()

> **stop**(): `void`

Defined in: [src/core/engine.ts:767](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L767)

#### Returns

`void`

***

### addLifecycleListener()

> `static` **addLifecycleListener**(`listener`): () => `void`

Defined in: [src/core/engine.ts:233](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L233)

注册生命周期监听；返回注销函数。

#### Parameters

##### listener

[`EngineLifecycleListener`](../interfaces/EngineLifecycleListener.md)

#### Returns

() => `void`

***

### Create()

> `static` **Create**(`config`): `Promise`\<`Engine`\>

Defined in: [src/core/engine.ts:319](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L319)

#### Parameters

##### config

[`EngineConfig`](../interfaces/EngineConfig.md)

#### Returns

`Promise`\<`Engine`\>

***

### forceDeviceLost()

> `static` **forceDeviceLost**(): `void`

Defined in: [src/core/engine.ts:250](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L250)

#### Returns

`void`
