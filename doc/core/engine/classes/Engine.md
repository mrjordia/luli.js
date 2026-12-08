[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/engine](../README.md) / Engine

# Class: Engine

Defined in: [src/core/engine.ts:177](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L177)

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

Defined in: [src/core/engine.ts:223](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L223)

***

### renderer

> `readonly` **renderer**: [`Renderer`](../../renderer/classes/Renderer.md)

Defined in: [src/core/engine.ts:182](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L182)

***

### onDeviceLost

> `static` **onDeviceLost**: (() => `void`) \| `null` = `null`

Defined in: [src/core/engine.ts:221](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L221)

***

### onDeviceRestored

> `static` **onDeviceRestored**: (() => `void`) \| `null` = `null`

Defined in: [src/core/engine.ts:222](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L222)

## Accessors

### canvasGroup

#### Get Signature

> **get** **canvasGroup**(): [`CanvasGroupStatus`](../../render/canvas-group/interfaces/CanvasGroupStatus.md)

Defined in: [src/core/engine.ts:783](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L783)

Canvas 组状态快照（只读诊断）。

这里暴露 `shared` / 尺寸 / `revision` / 参与者数量等生命周期信息。

##### Returns

[`CanvasGroupStatus`](../../render/canvas-group/interfaces/CanvasGroupStatus.md)

***

### clock

#### Get Signature

> **get** **clock**(): `Readonly`\<*typeof* `this._clock`\>

Defined in: [src/core/engine.ts:745](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L745)

##### Returns

`Readonly`\<*typeof* `this._clock`\>

***

### colorManagement

#### Get Signature

> **get** **colorManagement**(): [`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

Defined in: [src/core/engine.ts:751](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L751)

已解析的颜色管理配置（实际生效模式）

##### Returns

[`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

***

### frameGraphStats

#### Get Signature

> **get** **frameGraphStats**(): [`FrameGraphStatsSnapshot`](../../frame-graph/frame-graph-stats/interfaces/FrameGraphStatsSnapshot.md)

Defined in: [src/core/engine.ts:826](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L826)

Frame Graph 统计快照（只读，多视口合并）。

来自各视口的 `PostChainPass`：每 Pass 的 GPU/CPU 毫秒、带宽估算、
执行/跳过数量、瞬态逻辑/物理字节与别名节省。

无后处理链时返回空快照（`passes` 为空、`gpuTiming` 为 false）。

##### Returns

[`FrameGraphStatsSnapshot`](../../frame-graph/frame-graph-stats/interfaces/FrameGraphStatsSnapshot.md)

***

### frameId

#### Get Signature

> **get** **frameId**(): `number`

Defined in: [src/core/engine.ts:755](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L755)

当前渲染帧号，用于跨 Viewport 去重

##### Returns

`number`

***

### isRunning

#### Get Signature

> **get** **isRunning**(): `boolean`

Defined in: [src/core/engine.ts:744](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L744)

##### Returns

`boolean`

***

### limits

#### Get Signature

> **get** **limits**(): `Readonly`\<[`EngineLimits`](../interfaces/EngineLimits.md)\>

Defined in: [src/core/engine.ts:747](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L747)

当前生效的运行时限额（只读快照）

##### Returns

`Readonly`\<[`EngineLimits`](../interfaces/EngineLimits.md)\>

***

### multiviewConfig

#### Get Signature

> **get** **multiviewConfig**(): [`ResolvedMultiviewConfig`](../../render/multiview-config/type-aliases/ResolvedMultiviewConfig.md)

Defined in: [src/core/engine.ts:776](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L776)

多视口资源策略（组级，已解析/只读）。

决定是否尝试共享 Canvas 级 HDR 场景目标；实际结果见 `multiviewPlan`。

##### Returns

[`ResolvedMultiviewConfig`](../../render/multiview-config/type-aliases/ResolvedMultiviewConfig.md)

***

### multiviewPlan

#### Get Signature

> **get** **multiviewPlan**(): [`MultiviewPlan`](../../render/multiview-plan/interfaces/MultiviewPlan.md) \| `null`

Defined in: [src/core/engine.ts:764](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L764)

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

Defined in: [src/core/engine.ts:791](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L791)

多视口诊断统计（只读快照）。

包含：`sharedGroupId`、回退原因、颜色作用域、参与者、Presenter、
共享目标 `revision` 与显存估算、计划器运行/缓存命中次数。

##### Returns

[`MultiviewStats`](../interfaces/MultiviewStats.md)

***

### requestedColorManagement

#### Get Signature

> **get** **requestedColorManagement**(): [`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

Defined in: [src/core/engine.ts:753](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L753)

调用方请求的颜色管理配置（可能为 AUTO/HDR）

##### Returns

[`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

***

### adapter

#### Get Signature

> **get** `static` **adapter**(): `GPUAdapter`

Defined in: [src/core/engine.ts:412](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L412)

##### Returns

`GPUAdapter`

***

### device

#### Get Signature

> **get** `static` **device**(): `GPUDevice`

Defined in: [src/core/engine.ts:417](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L417)

##### Returns

`GPUDevice`

***

### instance

#### Get Signature

> **get** `static` **instance**(): `Engine`

Defined in: [src/core/engine.ts:407](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L407)

##### Returns

`Engine`

## Methods

### addViewport()

> **addViewport**(`viewportConfig`): [`Viewport`](../../viewport/classes/Viewport.md)

Defined in: [src/core/engine.ts:561](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L561)

#### Parameters

##### viewportConfig

[`ViewportConfig`](../../viewport/interfaces/ViewportConfig.md)

#### Returns

[`Viewport`](../../viewport/classes/Viewport.md)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/core/engine.ts:707](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L707)

#### Returns

`void`

***

### getViewportPlan()

> **getViewportPlan**(`viewportId`): [`RenderViewPlan`](../../render/multiview-plan/interfaces/RenderViewPlan.md) \| `null`

Defined in: [src/core/engine.ts:767](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L767)

某个视口在当前计划中的条目（不存在时返回 null）。

#### Parameters

##### viewportId

`string`

#### Returns

[`RenderViewPlan`](../../render/multiview-plan/interfaces/RenderViewPlan.md) \| `null`

***

### getViewports()

> **getViewports**(`out`): readonly [`Viewport`](../../viewport/classes/Viewport.md)[]

Defined in: [src/core/engine.ts:438](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L438)

#### Parameters

##### out

[`Viewport`](../../viewport/classes/Viewport.md)[]

#### Returns

readonly [`Viewport`](../../viewport/classes/Viewport.md)[]

***

### releaseGPUResources()

> **releaseGPUResources**(): `void`

Defined in: [src/core/engine.ts:729](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L729)

#### Returns

`void`

***

### removeViewport()

> **removeViewport**(`viewport`): `void`

Defined in: [src/core/engine.ts:581](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L581)

#### Parameters

##### viewport

[`Viewport`](../../viewport/classes/Viewport.md)

#### Returns

`void`

***

### setPixelRatio()

> **setPixelRatio**(`ratio`): `void`

Defined in: [src/core/engine.ts:449](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L449)

#### Parameters

##### ratio

`number`

#### Returns

`void`

***

### setSize()

> **setSize**(`width`, `height`): `void`

Defined in: [src/core/engine.ts:444](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L444)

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

Defined in: [src/core/engine.ts:616](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L616)

#### Returns

`void`

***

### stop()

> **stop**(): `void`

Defined in: [src/core/engine.ts:701](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L701)

#### Returns

`void`

***

### addLifecycleListener()

> `static` **addLifecycleListener**(`listener`): () => `void`

Defined in: [src/core/engine.ts:226](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L226)

注册生命周期监听；返回注销函数。

#### Parameters

##### listener

[`EngineLifecycleListener`](../interfaces/EngineLifecycleListener.md)

#### Returns

() => `void`

***

### Create()

> `static` **Create**(`config`): `Promise`\<`Engine`\>

Defined in: [src/core/engine.ts:307](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L307)

#### Parameters

##### config

[`EngineConfig`](../interfaces/EngineConfig.md)

#### Returns

`Promise`\<`Engine`\>

***

### forceDeviceLost()

> `static` **forceDeviceLost**(): `void`

Defined in: [src/core/engine.ts:243](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L243)

#### Returns

`void`
