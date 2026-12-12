[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [particle/particle-mesh-emitter-component](../README.md) / ParticleMeshEmitterComponent

# Class: ParticleMeshEmitterComponent

Defined in: [src/particle/particle-mesh-emitter-component.ts:31](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L31)

CPU 网格粒子组件：实例化网格 + 粒子模拟。

- 用户提供几何体与网格材质（Lambert / Standard / Basic），组件负责每帧写入实例矩阵/颜色；
- 自动获得实例化的光照、阴影、包围体与设备恢复能力；
- `startSize/endSize` 表示缩放倍数（相对几何体本地尺寸）；
- 颜色 alpha 淡出需要材质开启 `instanceColorAlpha`（组件默认开启）；
- 仅 LOCAL 空间、仅 FIXED 包围体（避免每帧 O(n) 聚合）。

## Extends

- [`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md)

## Constructors

### Constructor

> **new ParticleMeshEmitterComponent**(`geometry`, `material`, `emitterConfig?`, `config?`): `ParticleMeshEmitterComponent`

Defined in: [src/particle/particle-mesh-emitter-component.ts:35](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L35)

#### Parameters

##### geometry

[`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

##### material

[`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

##### emitterConfig?

`Partial`\<[`ParticleEmitterConfig`](../../particle-config/interfaces/ParticleEmitterConfig.md)\> = `{}`

##### config?

`Partial`\<[`ParticleMeshGraphicConfig`](../interfaces/ParticleMeshGraphicConfig.md)\> = `{}`

#### Returns

`ParticleMeshEmitterComponent`

#### Overrides

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`constructor`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/component.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L27)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`enabled`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#enabled)

***

### entity

> **entity**: [`Entity`](../../../core/entity/classes/Entity.md) \| `null` = `null`

Defined in: [src/core/component.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L26)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`entity`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#entity)

***

### geometry

> **geometry**: [`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

Defined in: [src/graphic/graphic-component.ts:46](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L46)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`geometry`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#geometry)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/component.ts:23](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L23)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`id`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#id)

***

### material

> **material**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/graphic/graphic-component.ts:47](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L47)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`material`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#material)

***

### meshEmitter

> `readonly` **meshEmitter**: [`ParticleMeshEmitter`](../../particle-mesh-emitter/classes/ParticleMeshEmitter.md)

Defined in: [src/particle/particle-mesh-emitter-component.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L33)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/component.ts:24](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L24)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`name`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#name)

***

### ownsGeometry

> **ownsGeometry**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L57)

资源所有权标记。
默认 false：glTF 实例会共享同一份 geometry/material，组件销毁时绝不能触碰；
只有"自己 new 出来、确定独占"的资源才应置为 true。

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`ownsGeometry`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#ownsgeometry)

***

### ownsMaterial

> **ownsMaterial**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L58)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`ownsMaterial`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#ownsmaterial)

***

### renderingGroupId

> **renderingGroupId**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:50](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L50)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`renderingGroupId`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#renderinggroupid)

***

### renderOrder

> **renderOrder**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:49](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L49)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`renderOrder`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#renderorder)

***

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L25)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`type`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#type)

## Accessors

### aliveCount

#### Get Signature

> **get** **aliveCount**(): `number`

Defined in: [src/particle/particle-mesh-emitter-component.ts:86](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L86)

##### Returns

`number`

***

### capacity

#### Get Signature

> **get** **capacity**(): `number`

Defined in: [src/graphic/instanced-mesh-component.ts:79](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L79)

实例容量

##### Returns

`number`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`capacity`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#capacity)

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

### count

#### Get Signature

> **get** **count**(): `number`

Defined in: [src/graphic/instanced-mesh-component.ts:74](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L74)

有效实例数

##### Returns

`number`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`count`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#count)

***

### instanceBuffer

#### Get Signature

> **get** **instanceBuffer**(): [`InstanceBuffer`](../../../geometry/instance-buffer/classes/InstanceBuffer.md)

Defined in: [src/graphic/instanced-mesh-component.ts:69](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L69)

批独占的实例缓冲（矩阵/颜色/容量/脏区）

##### Returns

[`InstanceBuffer`](../../../geometry/instance-buffer/classes/InstanceBuffer.md)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`instanceBuffer`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#instancebuffer)

***

### localAabb

#### Get Signature

> **get** **localAabb**(): [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/particle/particle-mesh-emitter-component.ts:94](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L94)

阴影范围计算用 AABB（本地空间）。
语义同 [localBoundingSphere](../../../graphic/graphic-component/classes/GraphicComponent.md#localboundingsphere)：默认取几何体，实例化组件覆盖为聚合包围盒。

##### Returns

[`Aabb`](../../../math/aabb/classes/Aabb.md)

#### Overrides

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`localAabb`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#localaabb)

***

### localBoundingSphere

#### Get Signature

> **get** **localBoundingSphere**(): [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/particle/particle-mesh-emitter-component.ts:90](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L90)

剔除用包围球（本地空间）。
默认取几何体的模型包围球；实例化组件覆盖为"全部实例聚合"的包围球，
从而保持几何体的包围体语义不被污染。

##### Returns

[`Sphere`](../../../math/sphere/classes/Sphere.md)

#### Overrides

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`localBoundingSphere`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#localboundingsphere)

***

### passMaterials

#### Get Signature

> **get** **passMaterials**(): readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L82)

额外绘制趟材质（只读视图）

##### Returns

readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`passMaterials`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#passmaterials)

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

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`pickable`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#pickable)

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

> **get** **renderable**(): [`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

Defined in: [src/graphic/instanced-mesh-component.ts:109](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L109)

本次绘制的顶点输入源。
默认直接使用几何体；实例化组件覆盖为"几何体 + 实例缓冲"的组合对象，
渲染层因此无需感知实例化细节。

##### Returns

[`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`renderable`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#renderable)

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

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`visible`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#visible)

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

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`addPassMaterial`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#addpassmaterial)

***

### burst()

> **burst**(`count?`): `this`

Defined in: [src/particle/particle-mesh-emitter-component.ts:124](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L124)

#### Parameters

##### count?

`number`

#### Returns

`this`

***

### clear()

> **clear**(): `this`

Defined in: [src/particle/particle-mesh-emitter-component.ts:119](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L119)

#### Returns

`this`

***

### clearPassMaterials()

> **clearPassMaterials**(): `void`

Defined in: [src/graphic/graphic-component.ts:98](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L98)

#### Returns

`void`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`clearPassMaterials`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#clearpassmaterials)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/particle/particle-mesh-emitter-component.ts:134](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L134)

按所有权标记释放独占的 geometry/material；共享资源不受影响

#### Returns

`void`

#### Overrides

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`destroy`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#destroy)

***

### flush()

> **flush**(): `this`

Defined in: [src/graphic/instanced-mesh-component.ts:104](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L104)

#### Returns

`this`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`flush`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#flush)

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

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`onAttach`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#onattach)

***

### onDetach()

> **onDetach**(): `void`

Defined in: [src/core/component.ts:38](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L38)

#### Returns

`void`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`onDetach`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#ondetach)

***

### pause()

> **pause**(): `this`

Defined in: [src/particle/particle-mesh-emitter-component.ts:103](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L103)

#### Returns

`this`

***

### play()

> **play**(): `this`

Defined in: [src/particle/particle-mesh-emitter-component.ts:98](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L98)

#### Returns

`this`

***

### prewarm()

> **prewarm**(`seconds`): `this`

Defined in: [src/particle/particle-mesh-emitter-component.ts:129](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L129)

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

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`removePassMaterial`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#removepassmaterial)

***

### restart()

> **restart**(): `this`

Defined in: [src/particle/particle-mesh-emitter-component.ts:114](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L114)

#### Returns

`this`

***

### setColorAt()

> **setColorAt**(`index`, `color`): `this`

Defined in: [src/graphic/instanced-mesh-component.ts:99](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L99)

#### Parameters

##### index

`number`

##### color

[`Color4`](../../../math/color4/classes/Color4.md)

#### Returns

`this`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`setColorAt`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#setcolorat)

***

### setCount()

> **setCount**(`count`): `this`

Defined in: [src/graphic/instanced-mesh-component.ts:83](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L83)

#### Parameters

##### count

`number`

#### Returns

`this`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`setCount`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#setcount)

***

### setMatrices()

> **setMatrices**(`data`): `this`

Defined in: [src/graphic/instanced-mesh-component.ts:94](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L94)

批量写入（列主序平铺，长度必须是 16 的倍数）

#### Parameters

##### data

`Float32Array`

#### Returns

`this`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`setMatrices`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#setmatrices)

***

### setMatrixAt()

> **setMatrixAt**(`index`, `matrix`): `this`

Defined in: [src/graphic/instanced-mesh-component.ts:88](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/instanced-mesh-component.ts#L88)

#### Parameters

##### index

`number`

##### matrix

[`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

#### Returns

`this`

#### Inherited from

[`InstancedMeshComponent`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md).[`setMatrixAt`](../../../graphic/instanced-mesh-component/classes/InstancedMeshComponent.md#setmatrixat)

***

### stop()

> **stop**(): `this`

Defined in: [src/particle/particle-mesh-emitter-component.ts:108](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L108)

#### Returns

`this`

***

### update()

> **update**(`delta`): `void`

Defined in: [src/particle/particle-mesh-emitter-component.ts:76](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/particle/particle-mesh-emitter-component.ts#L76)

由 ParticleSystem 每帧调用

#### Parameters

##### delta

`number`

#### Returns

`void`
