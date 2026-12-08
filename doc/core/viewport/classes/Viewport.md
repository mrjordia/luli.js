[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/viewport](../README.md) / Viewport

# Class: Viewport

Defined in: [src/core/viewport.ts:207](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L207)

视口：一个「场景 + 相机 + 渲染区域」的渲染单元。

## Remarks

视口拥有独立的系统集合（渲染 / 变换 / 相机 / 灯光 / 动画 / 粒子等）与 Pass 列表，
由 [Engine](../../engine/classes/Engine.md) 创建与管理；支持离屏渲染目标、后处理链、视口级雾 / 颜色管理覆盖，以及射线拾取能力。

## Constructors

### Constructor

> **new Viewport**(`config`, `renderSystem`): `Viewport`

Defined in: [src/core/viewport.ts:269](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L269)

#### Parameters

##### config

[`ViewportConfig`](../interfaces/ViewportConfig.md)

##### renderSystem

[`RenderSystem`](../../system/render-system/classes/RenderSystem.md)

#### Returns

`Viewport`

## Properties

### camera

> **camera**: [`Entity`](../../entity/classes/Entity.md)

Defined in: [src/core/viewport.ts:216](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L216)

***

### clearOptions

> **clearOptions**: [`ViewportClearOptions`](../interfaces/ViewportClearOptions.md)

Defined in: [src/core/viewport.ts:251](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L251)

***

### commandQueue

> `readonly` **commandQueue**: [`RenderCommandQueue`](../../render/render-command-queue/classes/RenderCommandQueue.md)

Defined in: [src/core/viewport.ts:267](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L267)

***

### depthOptions

> **depthOptions**: [`ViewportDepthOptions`](../interfaces/ViewportDepthOptions.md)

Defined in: [src/core/viewport.ts:252](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L252)

***

### enabled

> **enabled**: `boolean`

Defined in: [src/core/viewport.ts:214](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L214)

***

### fog

> **fog**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](../../scene/interfaces/FogConfig.md)\>

Defined in: [src/core/viewport.ts:219](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L219)

视口级雾覆盖；undefined 表示继承场景配置

***

### groupTransition

> **groupTransition**: `object`

Defined in: [src/core/viewport.ts:254](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L254)

渲染组切换时的附件加载策略（可运行时修改，下一帧生效）

#### preserveDepth

> **preserveDepth**: `boolean`

#### preserveStencil

> **preserveStencil**: `boolean`

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/viewport.ts:208](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L208)

***

### index

> **index**: `number`

Defined in: [src/core/viewport.ts:215](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L215)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/viewport.ts:213](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L213)

***

### outputTarget

> **outputTarget**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`RenderTarget`](../../render-target/classes/RenderTarget.md)\>

Defined in: [src/core/viewport.ts:212](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L212)

最终输出 RT；null = Canvas

***

### renderSystem

> **renderSystem**: [`RenderSystem`](../../system/render-system/classes/RenderSystem.md)

Defined in: [src/core/viewport.ts:217](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L217)

***

### renderTarget

> **renderTarget**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`RenderTarget`](../../render-target/classes/RenderTarget.md)\>

Defined in: [src/core/viewport.ts:210](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L210)

***

### scene

> **scene**: [`Scene`](../../scene/classes/Scene.md)

Defined in: [src/core/viewport.ts:209](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L209)

## Accessors

### animationSystem

#### Get Signature

> **get** **animationSystem**(): [`AnimationSystem`](../../system/animation-system/classes/AnimationSystem.md)

Defined in: [src/core/viewport.ts:634](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L634)

##### Returns

[`AnimationSystem`](../../system/animation-system/classes/AnimationSystem.md)

***

### attachmentSystem

#### Get Signature

> **get** **attachmentSystem**(): [`AttachmentSystem`](../../system/attachment-system/classes/AttachmentSystem.md)

Defined in: [src/core/viewport.ts:636](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L636)

##### Returns

[`AttachmentSystem`](../../system/attachment-system/classes/AttachmentSystem.md)

***

### cameraSystem

#### Get Signature

> **get** **cameraSystem**(): [`CameraSystem`](../../system/camera-system/classes/CameraSystem.md)

Defined in: [src/core/viewport.ts:369](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L369)

##### Returns

[`CameraSystem`](../../system/camera-system/classes/CameraSystem.md)

***

### canUseSharedHdrSceneTarget

#### Get Signature

> **get** **canUseSharedHdrSceneTarget**(): `boolean`

Defined in: [src/core/viewport.ts:492](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L492)

当前视口是否适合进入 Canvas 级共享 HDR 场景目标。

共享目标需要所有 Canvas 输出视口共用同一套场景颜色/深度；
有独立 RenderTarget、后处理或最终输出 RT 的视口必须保留私有路径。

##### Returns

`boolean`

***

### canvasOutputMode

#### Get Signature

> **get** **canvasOutputMode**(): [`COLOR_PIPELINE_MODE`](../../../color/color-management/enumerations/COLOR_PIPELINE_MODE.md) \| `null`

Defined in: [src/core/viewport.ts:604](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L604)

该视口是否输出到 Canvas；返回 null 表示输出到 RT。

##### Returns

[`COLOR_PIPELINE_MODE`](../../../color/color-management/enumerations/COLOR_PIPELINE_MODE.md) \| `null`

***

### canvasPixelHeight

#### Get Signature

> **get** **canvasPixelHeight**(): `number`

Defined in: [src/core/viewport.ts:365](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L365)

##### Returns

`number`

***

### canvasPixelWidth

#### Get Signature

> **get** **canvasPixelWidth**(): `number`

Defined in: [src/core/viewport.ts:364](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L364)

##### Returns

`number`

***

### canvasPixelX

#### Get Signature

> **get** **canvasPixelX**(): `number`

Defined in: [src/core/viewport.ts:362](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L362)

Canvas 上的绝对像素矩形（最终输出使用）。
与 pixelX/pixelY 分开：场景目标可能从 (0,0) 开始，但最终输出必须落在 Canvas 的视口区域。

##### Returns

`number`

***

### canvasPixelY

#### Get Signature

> **get** **canvasPixelY**(): `number`

Defined in: [src/core/viewport.ts:363](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L363)

##### Returns

`number`

***

### colorManagement

#### Get Signature

> **get** **colorManagement**(): `Partial`\<[`ColorManagementConfig`](../../../color/color-management/interfaces/ColorManagementConfig.md)\> \| `undefined`

Defined in: [src/core/viewport.ts:381](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L381)

视口级颜色管理覆盖；undefined 表示继承 Engine 配置。
运行时请整体替换对象（或调用 `invalidateColorManagement()`），
原地修改字段不会自动刷新缓存。

##### Returns

`Partial`\<[`ColorManagementConfig`](../../../color/color-management/interfaces/ColorManagementConfig.md)\> \| `undefined`

#### Set Signature

> **set** **colorManagement**(`value`): `void`

Defined in: [src/core/viewport.ts:385](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L385)

##### Parameters

###### value

`Partial`\<[`ColorManagementConfig`](../../../color/color-management/interfaces/ColorManagementConfig.md)\> \| `undefined`

##### Returns

`void`

***

### colorOutputToCanvas

#### Get Signature

> **get** **colorOutputToCanvas**(): `boolean`

Defined in: [src/core/viewport.ts:586](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L586)

兼容旧命名。

##### Returns

`boolean`

***

### colorTarget

#### Get Signature

> **get** **colorTarget**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`RenderTarget`](../../render-target/classes/RenderTarget.md)\>

Defined in: [src/core/viewport.ts:517](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L517)

本次渲染实际使用的颜色目标：共享 HDR 目标 > 私有 HDR 目标 > 用户 RenderTarget。

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`RenderTarget`](../../render-target/classes/RenderTarget.md)\>

***

### dither

#### Get Signature

> **get** **dither**(): `boolean`

Defined in: [src/core/viewport.ts:412](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L412)

运行时最终输出 dither 开关（仅 PresentPass/最终输出使用）。

##### Returns

`boolean`

#### Set Signature

> **set** **dither**(`value`): `void`

Defined in: [src/core/viewport.ts:416](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L416)

##### Parameters

###### value

`boolean`

##### Returns

`void`

***

### effectiveColorManagement

#### Get Signature

> **get** **effectiveColorManagement**(): [`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

Defined in: [src/core/viewport.ts:426](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L426)

实际生效的颜色管理配置：Engine 默认 + 视口覆盖（按覆盖对象引用缓存）。

##### Returns

[`ResolvedColorManagementConfig`](../../../color/color-management/type-aliases/ResolvedColorManagementConfig.md)

***

### effectiveFog

#### Get Signature

> **get** **effectiveFog**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](../../scene/interfaces/FogConfig.md)\>

Defined in: [src/core/viewport.ts:372](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L372)

实际生效的雾配置：视口覆盖优先，未覆盖（undefined）时回退场景配置

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](../../scene/interfaces/FogConfig.md)\>

***

### exposure

#### Get Signature

> **get** **exposure**(): `number`

Defined in: [src/core/viewport.ts:397](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L397)

运行时曝光（EV）；等价于替换 colorManagement.exposure。

##### Returns

`number`

#### Set Signature

> **set** **exposure**(`value`): `void`

Defined in: [src/core/viewport.ts:401](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L401)

##### Parameters

###### value

`number`

##### Returns

`void`

***

### hasPostProcess

#### Get Signature

> **get** **hasPostProcess**(): `boolean`

Defined in: [src/core/viewport.ts:599](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L599)

是否包含后处理 Pass（清屏/最终输出策略使用）。

##### Returns

`boolean`

***

### height

#### Get Signature

> **get** **height**(): `number`

Defined in: [src/core/viewport.ts:329](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L329)

##### Returns

`number`

***

### lightSystem

#### Get Signature

> **get** **lightSystem**(): [`LightSystem`](../../system/light-system/classes/LightSystem.md)

Defined in: [src/core/viewport.ts:367](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L367)

##### Returns

[`LightSystem`](../../system/light-system/classes/LightSystem.md)

***

### materialEncodesOutput

#### Get Signature

> **get** **materialEncodesOutput**(): `boolean`

Defined in: [src/core/viewport.ts:576](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L576)

是否由材质直接编码最终输出（LDR 且无后处理；RT 按其 colorSpace）。

##### Returns

`boolean`

***

### materialShaderContext

#### Get Signature

> **get** **materialShaderContext**(): [`MaterialShaderContext`](../../../material/material-shader-context/interfaces/MaterialShaderContext.md)

Defined in: [src/core/viewport.ts:611](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L611)

材质生成 shader 时使用的上下文（按颜色配置与输出目标缓存）。

##### Returns

[`MaterialShaderContext`](../../../material/material-shader-context/interfaces/MaterialShaderContext.md)

***

### particleSystem

#### Get Signature

> **get** **particleSystem**(): [`ParticleSystem`](../../system/particle-system/classes/ParticleSystem.md)

Defined in: [src/core/viewport.ts:638](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L638)

##### Returns

[`ParticleSystem`](../../system/particle-system/classes/ParticleSystem.md)

***

### passes

#### Get Signature

> **get** **passes**(): readonly [`RenderPass`](../../pass/render-pass/classes/RenderPass.md)[]

Defined in: [src/core/viewport.ts:726](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L726)

##### Returns

readonly [`RenderPass`](../../pass/render-pass/classes/RenderPass.md)[]

***

### pixelHeight

#### Get Signature

> **get** **pixelHeight**(): `number`

Defined in: [src/core/viewport.ts:353](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L353)

##### Returns

`number`

***

### pixelWidth

#### Get Signature

> **get** **pixelWidth**(): `number`

Defined in: [src/core/viewport.ts:348](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L348)

##### Returns

`number`

***

### pixelX

#### Get Signature

> **get** **pixelX**(): `number`

Defined in: [src/core/viewport.ts:338](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L338)

场景目标内的绘制矩形。

- 每视口独立 HDR 目标 / 用户 RenderTarget：局部坐标 `(0,0,target.size)`；
- Canvas 级共享 HDR 目标：使用 Canvas 绝对矩形（目标本身与 Canvas 同尺寸）；
- 直接写 Canvas：使用 Canvas 绝对矩形。

##### Returns

`number`

***

### pixelY

#### Get Signature

> **get** **pixelY**(): `number`

Defined in: [src/core/viewport.ts:343](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L343)

##### Returns

`number`

***

### presentedByGroup

#### Get Signature

> **get** **presentedByGroup**(): `boolean`

Defined in: [src/core/viewport.ts:477](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L477)

最终输出是否由组级 Presenter（`GroupPresenter`）统一执行。

为 `true` 时该视口自身的 `OutputPass` 必须跳过，

##### Returns

`boolean`

***

### sceneColorSpace

#### Get Signature

> **get** **sceneColorSpace**(): [`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

Defined in: [src/core/viewport.ts:591](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L591)

当前场景颜色目标的数据颜色空间。

##### Returns

[`COLOR_SPACE`](../../../color/color-space/enumerations/COLOR_SPACE.md)

***

### sceneTarget

#### Get Signature

> **get** **sceneTarget**(): [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`RenderTarget`](../../render-target/classes/RenderTarget.md)\>

Defined in: [src/core/viewport.ts:458](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L458)

HDR 场景目标；非 HDR 模式为 null。

##### Returns

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`RenderTarget`](../../render-target/classes/RenderTarget.md)\>

***

### sharedSceneOutputOwner

#### Get Signature

> **get** **sharedSceneOutputOwner**(): `boolean`

Defined in: [src/core/viewport.ts:468](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L468)

是否为共享场景目标最终 OutputPass 的所有者。

##### Returns

`boolean`

***

### systems

#### Get Signature

> **get** **systems**(): [`AbstractSystem`](../../system/abstract-system/classes/AbstractSystem.md)[]

Defined in: [src/core/viewport.ts:640](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L640)

##### Returns

[`AbstractSystem`](../../system/abstract-system/classes/AbstractSystem.md)[]

***

### transformSystem

#### Get Signature

> **get** **transformSystem**(): [`TransformSystem`](../../system/transform-system/classes/TransformSystem.md)

Defined in: [src/core/viewport.ts:632](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L632)

##### Returns

[`TransformSystem`](../../system/transform-system/classes/TransformSystem.md)

***

### usesSharedSceneTarget

#### Get Signature

> **get** **usesSharedSceneTarget**(): `boolean`

Defined in: [src/core/viewport.ts:463](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L463)

是否使用 Canvas 级共享 HDR 场景目标（多视口共享颜色/深度）。

##### Returns

`boolean`

***

### width

#### Get Signature

> **get** **width**(): `number`

Defined in: [src/core/viewport.ts:328](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L328)

##### Returns

`number`

***

### x

#### Get Signature

> **get** **x**(): `number`

Defined in: [src/core/viewport.ts:326](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L326)

##### Returns

`number`

***

### y

#### Get Signature

> **get** **y**(): `number`

Defined in: [src/core/viewport.ts:327](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L327)

##### Returns

`number`

## Methods

### addPass()

> **addPass**(`pass`): `this`

Defined in: [src/core/viewport.ts:698](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L698)

#### Parameters

##### pass

[`RenderPass`](../../pass/render-pass/classes/RenderPass.md)

#### Returns

`this`

***

### assignSharedSceneTarget()

> **assignSharedSceneTarget**(`target`, `outputOwner?`): `void`

Defined in: [src/core/viewport.ts:503](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L503)

由 Engine 分配共享场景目标；`target = null` 表示恢复私有目标。
共享目标由 Engine 拥有，Viewport 不负责销毁。

#### Parameters

##### target

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`RenderTarget`](../../render-target/classes/RenderTarget.md)\>

##### outputOwner?

`boolean` = `false`

#### Returns

`void`

***

### createRay()

> **createRay**(`ndcX`, `ndcY`, `outOrigin`, `outDirection`): `void`

Defined in: [src/core/viewport.ts:745](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L745)

由 NDC 构造世界空间射线。

NDC 约定：`x/y ∈ [-1, 1]`，原点在视口中心，**+y 向上**（与 three.js 一致）；
深度域 `[0, 1]`（WebGPU）。近/远平面分别经 `inverseProjection` 与 `inverseView`
变换 —— `Algebra.TransformVecByMat44` 内含透视除法，正好用于 NDC→view。

#### Parameters

##### ndcX

`number`

##### ndcY

`number`

##### outOrigin

[`Vector3`](../../../math/vector3/classes/Vector3.md)

##### outDirection

[`Vector3`](../../../math/vector3/classes/Vector3.md)

#### Returns

`void`

***

### destroy()

> **destroy**(): `void`

Defined in: [src/core/viewport.ts:935](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L935)

#### Returns

`void`

***

### invalidateColorManagement()

> **invalidateColorManagement**(): `void`

Defined in: [src/core/viewport.ts:392](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L392)

原地修改覆盖字段后调用，使 effectiveColorManagement 重新解析。

#### Returns

`void`

***

### pick()

> **pick**(`ndcX`, `ndcY`, `options?`): [`PickResult`](../interfaces/PickResult.md) \| `null`

Defined in: [src/core/viewport.ts:783](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L783)

射线拾取（ADR-0004 §7）。

- **不依赖**空间索引：有索引时用 `raycast` 粗筛，无索引时遍历场景，两条路径结果一致；
- 默认包围球判定；`precise` 走三角级（仅 `AbstractIndexedGeometry`）；
- 实例批逐实例判定并返回 `instanceIndex`；
- `visible = false`（= `enabled = false`）的组件与 `entity.enabled = false` 的子树不参与拾取；
- 视锥外的物体**可以**被拾取（射线本来就会打到背后），与 three.js 一致。

#### Parameters

##### ndcX

`number`

##### ndcY

`number`

##### options?

[`PickOptions`](../interfaces/PickOptions.md) = `{}`

#### Returns

[`PickResult`](../interfaces/PickResult.md) \| `null`

***

### removePass()

> **removePass**(`name`, `destroy?`): `this`

Defined in: [src/core/viewport.ts:718](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L718)

移除指定名称的 Pass。

#### Parameters

##### name

`string`

##### destroy?

`boolean` = `true`

是否同时销毁 Pass 持有的 GPU 资源（默认 true，避免泄漏；
               如需移除后复用同一实例，请显式传 false）

#### Returns

`this`

***

### setAllClearMode()

> **setAllClearMode**(`mode`): `void`

Defined in: [src/core/viewport.ts:692](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L692)

#### Parameters

##### mode

[`ATTACHMENT_LOAD_OP`](../../../constant/enumerations/ATTACHMENT_LOAD_OP.md)

#### Returns

`void`

***

### setDither()

> **setDither**(`value`): `this`

Defined in: [src/core/viewport.ts:420](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L420)

#### Parameters

##### value

`boolean`

#### Returns

`this`

***

### setExposure()

> **setExposure**(`value`): `this`

Defined in: [src/core/viewport.ts:406](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L406)

#### Parameters

##### value

`number`

#### Returns

`this`

***

### setGroupPresented()

> **setGroupPresented**(`value`): `void`

Defined in: [src/core/viewport.ts:482](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L482)

由 `Engine` 设置：该视口是否需要让出最终输出给组级 Presenter。

#### Parameters

##### value

`boolean`

#### Returns

`void`

***

### syncPixelRect()

> **syncPixelRect**(`targetWidth`, `targetHeight`): `void`

Defined in: [src/core/viewport.ts:687](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L687)

按渲染目标的设备像素尺寸刷新画布视口的像素矩形。
由 Engine 在每帧收集命令前统一调用，避免 ClearPass(priority 0)
读到 RenderSystem(GeometryPass 内) 上一帧写下的旧值。
RenderTarget 视口使用自身尺寸，不参与该计算。

#### Parameters

##### targetWidth

`number`

##### targetHeight

`number`

#### Returns

`void`

***

### syncSceneTarget()

> **syncSceneTarget**(`renderer`): `void`

Defined in: [src/core/viewport.ts:525](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L525)

创建/调整 HDR 场景目标（由 Engine 每帧在像素矩形同步后调用）。
非 HDR 或设备不支持时释放内部目标。

#### Parameters

##### renderer

[`Renderer`](../../renderer/classes/Renderer.md)

#### Returns

`void`

***

### update()

> **update**(`delta`, `frameId?`): `void`

Defined in: [src/core/viewport.ts:728](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L728)

#### Parameters

##### delta

`number`

##### frameId?

`number`

#### Returns

`void`

***

### updatePixelRect()

> **updatePixelRect**(`targetWidth`, `targetHeight`): `Viewport`

Defined in: [src/core/viewport.ts:655](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/viewport.ts#L655)

#### Parameters

##### targetWidth

`number`

##### targetHeight

`number`

#### Returns

`Viewport`
