[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [particle/particle-gpu-emitter-component](../README.md) / ParticleGpuEmitterComponent

# Class: ParticleGpuEmitterComponent

Defined in: [src/particle/particle-gpu-emitter-component.ts:43](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L43)

GPU 粒子发射器组件（固定池连续发射）。

与 CPU 版 `ParticleEmitterComponent` 的区别：
 - 粒子状态与实例数据常驻 GPU，由 `ParticleComputePass` 每帧 dispatch 一次；
 - 不支持 burst / ADAPTIVE 包围体 / WORLD 空间（固定池按 `emissionRate × 平均寿命` 收敛）；
 - 活跃实例数由 CPU 计算，几何体 `instanceCount` 精确，无需回读。

## Extends

- [`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md)

## Constructors

### Constructor

> **new ParticleGpuEmitterComponent**(`emitterConfig?`, `graphicConfig?`): `ParticleGpuEmitterComponent`

Defined in: [src/particle/particle-gpu-emitter-component.ts:53](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L53)

#### Parameters

##### emitterConfig?

`Partial`\<[`ParticleEmitterConfig`](../../particle-config/interfaces/ParticleEmitterConfig.md)\> = `{}`

##### graphicConfig?

`Partial`\<[`ParticleGpuGraphicConfig`](../interfaces/ParticleGpuGraphicConfig.md)\> = `{}`

#### Returns

`ParticleGpuEmitterComponent`

#### Overrides

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`constructor`](../../../graphic/graphic-component/classes/GraphicComponent.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/component.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L27)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`enabled`](../../../graphic/graphic-component/classes/GraphicComponent.md#enabled)

***

### entity

> **entity**: [`Entity`](../../../core/entity/classes/Entity.md) \| `null` = `null`

Defined in: [src/core/component.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L26)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`entity`](../../../graphic/graphic-component/classes/GraphicComponent.md#entity)

***

### geometry

> **geometry**: [`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

Defined in: [src/graphic/graphic-component.ts:46](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L46)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`geometry`](../../../graphic/graphic-component/classes/GraphicComponent.md#geometry)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/component.ts:23](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L23)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`id`](../../../graphic/graphic-component/classes/GraphicComponent.md#id)

***

### material

> **material**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/graphic/graphic-component.ts:47](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L47)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`material`](../../../graphic/graphic-component/classes/GraphicComponent.md#material)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/component.ts:24](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L24)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`name`](../../../graphic/graphic-component/classes/GraphicComponent.md#name)

***

### ownsGeometry

> **ownsGeometry**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L57)

资源所有权标记。
默认 false：glTF 实例会共享同一份 geometry/material，组件销毁时绝不能触碰；
只有"自己 new 出来、确定独占"的资源才应置为 true。

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`ownsGeometry`](../../../graphic/graphic-component/classes/GraphicComponent.md#ownsgeometry)

***

### ownsMaterial

> **ownsMaterial**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L58)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`ownsMaterial`](../../../graphic/graphic-component/classes/GraphicComponent.md#ownsmaterial)

***

### particleGeometry

> `readonly` **particleGeometry**: [`ParticleGeometry`](../../particle-geometry/classes/ParticleGeometry.md)

Defined in: [src/particle/particle-gpu-emitter-component.ts:46](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L46)

***

### particleMaterial

> `readonly` **particleMaterial**: [`ParticleMaterial`](../../particle-material/classes/ParticleMaterial.md)

Defined in: [src/particle/particle-gpu-emitter-component.ts:47](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L47)

***

### renderingGroupId

> **renderingGroupId**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:50](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L50)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`renderingGroupId`](../../../graphic/graphic-component/classes/GraphicComponent.md#renderinggroupid)

***

### renderOrder

> **renderOrder**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:49](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L49)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`renderOrder`](../../../graphic/graphic-component/classes/GraphicComponent.md#renderorder)

***

### simulator

> `readonly` **simulator**: [`ParticleGpuSimulator`](../../particle-gpu-simulator/classes/ParticleGpuSimulator.md)

Defined in: [src/particle/particle-gpu-emitter-component.ts:45](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L45)

***

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L25)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`type`](../../../graphic/graphic-component/classes/GraphicComponent.md#type)

## Accessors

### activeCount

#### Get Signature

> **get** **activeCount**(): `number`

Defined in: [src/particle/particle-gpu-emitter-component.ts:156](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L156)

##### Returns

`number`

***

### castShadow

#### Get Signature

> **get** **castShadow**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:110](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L110)

##### Returns

`boolean`

#### Set Signature

> **set** **castShadow**(`value`): `void`

Defined in: [src/graphic/graphic-component.ts:114](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L114)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`BaseLineComponent`](../../../graphic/base-line-component/classes/BaseLineComponent.md).[`castShadow`](../../../graphic/base-line-component/classes/BaseLineComponent.md#castshadow)

***

### isPaused

#### Get Signature

> **get** **isPaused**(): `boolean`

Defined in: [src/particle/particle-gpu-emitter-component.ts:160](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L160)

##### Returns

`boolean`

***

### localAabb

#### Get Signature

> **get** **localAabb**(): [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/particle/particle-gpu-emitter-component.ts:152](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L152)

阴影范围计算用 AABB（本地空间）。
语义同 [localBoundingSphere](../../../graphic/graphic-component/classes/GraphicComponent.md#localboundingsphere)：默认取几何体，实例化组件覆盖为聚合包围盒。

##### Returns

[`Aabb`](../../../math/aabb/classes/Aabb.md)

#### Overrides

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`localAabb`](../../../graphic/graphic-component/classes/GraphicComponent.md#localaabb)

***

### localBoundingSphere

#### Get Signature

> **get** **localBoundingSphere**(): [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/particle/particle-gpu-emitter-component.ts:148](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L148)

剔除用包围球（本地空间）。
默认取几何体的模型包围球；实例化组件覆盖为"全部实例聚合"的包围球，
从而保持几何体的包围体语义不被污染。

##### Returns

[`Sphere`](../../../math/sphere/classes/Sphere.md)

#### Overrides

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`localBoundingSphere`](../../../graphic/graphic-component/classes/GraphicComponent.md#localboundingsphere)

***

### passMaterials

#### Get Signature

> **get** **passMaterials**(): readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L82)

额外绘制趟材质（只读视图）

##### Returns

readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`passMaterials`](../../../graphic/graphic-component/classes/GraphicComponent.md#passmaterials)

***

### pickable

#### Get Signature

> **get** **pickable**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:130](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L130)

是否参与射线 / 交互查询（默认 `true`）。

##### Remarks

与 [visible](../../../graphic/graphic-component/classes/GraphicComponent.md#visible) 正交，是本库三个独立开关中的一个：
 - `entity.enabled`：整棵子树不渲染、不更新、不可拾取；
 - `component.visible`（= `enabled`）：该组件不渲染、不可拾取；
 - `pickable`：**照常渲染 / 投影 / 剔除，但射线打不到**。

由 `core/raycast` 的候选过滤读取（`RaycastOptions.pickableOnly`，默认 `true`）；
该字段是纯状态读写，**不会**触发场景版本号或空间索引重建。

##### Returns

`boolean`

#### Set Signature

> **set** **pickable**(`value`): `void`

Defined in: [src/graphic/graphic-component.ts:134](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L134)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`pickable`](../../../graphic/graphic-component/classes/GraphicComponent.md#pickable)

***

### receiveShadow

#### Get Signature

> **get** **receiveShadow**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:102](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L102)

##### Returns

`boolean`

#### Set Signature

> **set** **receiveShadow**(`value`): `void`

Defined in: [src/graphic/graphic-component.ts:106](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L106)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`BaseLineComponent`](../../../graphic/base-line-component/classes/BaseLineComponent.md).[`receiveShadow`](../../../graphic/base-line-component/classes/BaseLineComponent.md#receiveshadow)

***

### renderable

#### Get Signature

> **get** **renderable**(): [`ParticleGeometry`](../../particle-geometry/classes/ParticleGeometry.md)

Defined in: [src/particle/particle-gpu-emitter-component.ts:141](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L141)

本次绘制的顶点输入源。
默认直接使用几何体；实例化组件覆盖为"几何体 + 实例缓冲"的组合对象，
渲染层因此无需感知实例化细节。

##### Returns

[`ParticleGeometry`](../../particle-geometry/classes/ParticleGeometry.md)

#### Overrides

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`renderable`](../../../graphic/graphic-component/classes/GraphicComponent.md#renderable)

***

### visible

#### Get Signature

> **get** **visible**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:146](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L146)

可见性开关（与 three.js `Object3D.visible` / Babylon `isVisible` 同名）。

**它是 `Component.enabled` 的访问器别名，不是独立状态**：
 - `visible = false` ⇒ 不产生渲染项、不投射也不接收阴影（与对标引擎一致）；
 - 不进入管线特征签名（`abstract-material.ts` 的 `featureKey`），不触发管线重建；
 - 动画 / 变换等其它组件继续工作 —— 需要"只停某一个组件"时直接用组件级 `enabled`。

##### Returns

`boolean`

#### Set Signature

> **set** **visible**(`value`): `void`

Defined in: [src/graphic/graphic-component.ts:150](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L150)

##### Parameters

###### value

`boolean`

##### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`visible`](../../../graphic/graphic-component/classes/GraphicComponent.md#visible)

## Methods

### addPassMaterial()

> **addPassMaterial**(`material`): `void`

Defined in: [src/graphic/graphic-component.ts:87](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L87)

追加一个绘制趟（重复材质忽略）；变更在下一帧生效

#### Parameters

##### material

[`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`addPassMaterial`](../../../graphic/graphic-component/classes/GraphicComponent.md#addpassmaterial)

***

### clearPassMaterials()

> **clearPassMaterials**(): `void`

Defined in: [src/graphic/graphic-component.ts:98](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L98)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`clearPassMaterials`](../../../graphic/graphic-component/classes/GraphicComponent.md#clearpassmaterials)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/particle/particle-gpu-emitter-component.ts:174](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L174)

按所有权标记释放独占的 geometry/material；共享资源不受影响

#### Returns

`void`

#### Overrides

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`destroy`](../../../graphic/graphic-component/classes/GraphicComponent.md#destroy)

***

### enqueueCompute()

> **enqueueCompute**(`queue`): `boolean`

Defined in: [src/particle/particle-gpu-emitter-component.ts:136](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L136)

由 ParticleComputePass 调用

#### Parameters

##### queue

[`RenderCommandQueue`](../../../core/render/render-command-queue/classes/RenderCommandQueue.md)

#### Returns

`boolean`

***

### onAttach()

> **onAttach**(`entity`): `void`

Defined in: [src/core/component.ts:34](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L34)

#### Parameters

##### entity

[`Entity`](../../../core/entity/classes/Entity.md)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`onAttach`](../../../graphic/graphic-component/classes/GraphicComponent.md#onattach)

***

### onDetach()

> **onDetach**(): `void`

Defined in: [src/core/component.ts:38](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L38)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`onDetach`](../../../graphic/graphic-component/classes/GraphicComponent.md#ondetach)

***

### pause()

> **pause**(): `this`

Defined in: [src/particle/particle-gpu-emitter-component.ts:164](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L164)

#### Returns

`this`

***

### play()

> **play**(): `this`

Defined in: [src/particle/particle-gpu-emitter-component.ts:169](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L169)

#### Returns

`this`

***

### removePassMaterial()

> **removePassMaterial**(`material`): `void`

Defined in: [src/graphic/graphic-component.ts:92](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L92)

#### Parameters

##### material

[`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`removePassMaterial`](../../../graphic/graphic-component/classes/GraphicComponent.md#removepassmaterial)

***

### update()

> **update**(`delta`): `void`

Defined in: [src/particle/particle-gpu-emitter-component.ts:124](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-gpu-emitter-component.ts#L124)

由 ParticleSystem 每帧调用（仅更新 uniform 并置 pending，dispatch 由 ComputePass 完成）

#### Parameters

##### delta

`number`

#### Returns

`void`
