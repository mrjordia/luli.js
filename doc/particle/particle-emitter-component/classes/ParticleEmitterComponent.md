[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [particle/particle-emitter-component](../README.md) / ParticleEmitterComponent

# Class: ParticleEmitterComponent

Defined in: [src/particle/particle-emitter-component.ts:51](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L51)

粒子发射器组件：一个实体 = 一个发射器 = 一次 draw。

- 自建 `ParticleBuffer` / `ParticleGeometry` / `ParticleMaterial`，默认由组件负责销毁；
- 模拟由 `ParticleSystem` 每帧调用 `update(delta)` 驱动；
- 剔除/阴影使用发射器本地空间的聚合包围体（粒子不参与阴影采集）；
- 材质默认共享语义与 Points 一致：同一贴图/参数建议共享 `ParticleMaterial`，
  否则每个发射器会各自生成一条管线。

## Extends

- [`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md)

## Constructors

### Constructor

> **new ParticleEmitterComponent**(`emitterConfig?`, `graphicConfig?`): `ParticleEmitterComponent`

Defined in: [src/particle/particle-emitter-component.ts:62](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L62)

#### Parameters

##### emitterConfig?

`Partial`\<[`ParticleEmitterConfig`](../../particle-config/interfaces/ParticleEmitterConfig.md)\> = `{}`

##### graphicConfig?

`Partial`\<[`ParticleGraphicConfig`](../interfaces/ParticleGraphicConfig.md)\> = `{}`

#### Returns

`ParticleEmitterComponent`

#### Overrides

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`constructor`](../../../graphic/graphic-component/classes/GraphicComponent.md#constructor)

## Properties

### emitter

> `readonly` **emitter**: [`ParticleEmitter`](../../particle-emitter/classes/ParticleEmitter.md)

Defined in: [src/particle/particle-emitter-component.ts:53](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L53)

***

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

Defined in: [src/particle/particle-emitter-component.ts:54](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L54)

***

### particleMaterial

> `readonly` **particleMaterial**: [`ParticleMaterial`](../../particle-material/classes/ParticleMaterial.md)

Defined in: [src/particle/particle-emitter-component.ts:55](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L55)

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

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L25)

#### Inherited from

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`type`](../../../graphic/graphic-component/classes/GraphicComponent.md#type)

## Accessors

### aliveCount

#### Get Signature

> **get** **aliveCount**(): `number`

Defined in: [src/particle/particle-emitter-component.ts:172](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L172)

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

### localAabb

#### Get Signature

> **get** **localAabb**(): [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/particle/particle-emitter-component.ts:168](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L168)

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

Defined in: [src/particle/particle-emitter-component.ts:156](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L156)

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

Defined in: [src/particle/particle-emitter-component.ts:150](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L150)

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

### burst()

> **burst**(`count?`): `this`

Defined in: [src/particle/particle-emitter-component.ts:213](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L213)

立即爆发；显式传入时会先同步 instanceCount，便于暂停态下渲染

#### Parameters

##### count?

`number`

#### Returns

`this`

***

### clear()

> **clear**(): `this`

Defined in: [src/particle/particle-emitter-component.ts:198](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L198)

#### Returns

`this`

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

Defined in: [src/particle/particle-emitter-component.ts:229](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L229)

按所有权标记释放独占的 geometry/material；共享资源不受影响

#### Returns

`void`

#### Overrides

[`GraphicComponent`](../../../graphic/graphic-component/classes/GraphicComponent.md).[`destroy`](../../../graphic/graphic-component/classes/GraphicComponent.md#destroy)

***

### flush()

> **flush**(): `this`

Defined in: [src/particle/particle-emitter-component.ts:145](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L145)

手动提交缓冲脏区（autoFlush = false 时使用）

#### Returns

`this`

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

Defined in: [src/particle/particle-emitter-component.ts:181](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L181)

#### Returns

`this`

***

### play()

> **play**(): `this`

Defined in: [src/particle/particle-emitter-component.ts:176](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L176)

#### Returns

`this`

***

### prewarm()

> **prewarm**(`seconds`): `this`

Defined in: [src/particle/particle-emitter-component.ts:205](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L205)

预模拟（WORLD 空间请在挂载实体后调用，才能使用正确的发射变换）

#### Parameters

##### seconds

`number`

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

### restart()

> **restart**(): `this`

Defined in: [src/particle/particle-emitter-component.ts:192](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L192)

#### Returns

`this`

***

### stop()

> **stop**(): `this`

Defined in: [src/particle/particle-emitter-component.ts:186](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L186)

#### Returns

`this`

***

### update()

> **update**(`delta`): `void`

Defined in: [src/particle/particle-emitter-component.ts:128](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-emitter-component.ts#L128)

由 ParticleSystem 每帧调用

#### Parameters

##### delta

`number`

#### Returns

`void`
