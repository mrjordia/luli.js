[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/graphic-component](../README.md) / GraphicComponent

# Class: GraphicComponent

Defined in: [src/graphic/graphic-component.ts:45](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L45)

图形组件抽象基类：几何 + 材质 + 可见性的可渲染组件。

## Remarks

是所有可渲染组件（网格 / 点 / 线 / 实例 / LOD 等）的共同父类，
由 `RenderSystem` 每帧收集并生成绘制命令；视锥剔除与射线拾取也基于此组件。

## Extends

- [`Component`](../../../core/component/classes/Component.md)

## Extended by

- [`BaseLineComponent`](../../base-line-component/classes/BaseLineComponent.md)
- [`BasePointsComponent`](../../base-points-component/classes/BasePointsComponent.md)
- [`InstancedMeshComponent`](../../instanced-mesh-component/classes/InstancedMeshComponent.md)
- [`LODMeshComponent`](../../lod-mesh-component/classes/LODMeshComponent.md)
- [`MeshComponent`](../../mesh-component/classes/MeshComponent.md)
- [`PointsComponent`](../../points-component/classes/PointsComponent.md)
- [`ParticleEmitterComponent`](../../../particle/particle-emitter-component/classes/ParticleEmitterComponent.md)
- [`ParticleGpuEmitterComponent`](../../../particle/particle-gpu-emitter-component/classes/ParticleGpuEmitterComponent.md)

## Constructors

### Constructor

> **new GraphicComponent**(`type`, `geometry`, `material`, `config?`): `GraphicComponent`

Defined in: [src/graphic/graphic-component.ts:67](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L67)

#### Parameters

##### type

[`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

##### geometry

[`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

##### material

[`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

##### config?

`Partial`\<[`GraphicComponentConfig`](../interfaces/GraphicComponentConfig.md)\> = `{}`

#### Returns

`GraphicComponent`

#### Overrides

[`Component`](../../../core/component/classes/Component.md).[`constructor`](../../../core/component/classes/Component.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/component.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L27)

#### Inherited from

[`ParticleGpuEmitterComponent`](../../../particle/particle-gpu-emitter-component/classes/ParticleGpuEmitterComponent.md).[`enabled`](../../../particle/particle-gpu-emitter-component/classes/ParticleGpuEmitterComponent.md#enabled)

***

### entity

> **entity**: [`Entity`](../../../core/entity/classes/Entity.md) \| `null` = `null`

Defined in: [src/core/component.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L26)

#### Inherited from

[`ParticleGpuEmitterComponent`](../../../particle/particle-gpu-emitter-component/classes/ParticleGpuEmitterComponent.md).[`entity`](../../../particle/particle-gpu-emitter-component/classes/ParticleGpuEmitterComponent.md#entity)

***

### geometry

> **geometry**: [`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

Defined in: [src/graphic/graphic-component.ts:46](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L46)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/component.ts:23](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L23)

#### Inherited from

[`ParticleGpuEmitterComponent`](../../../particle/particle-gpu-emitter-component/classes/ParticleGpuEmitterComponent.md).[`id`](../../../particle/particle-gpu-emitter-component/classes/ParticleGpuEmitterComponent.md#id)

***

### material

> **material**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/graphic/graphic-component.ts:47](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L47)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/component.ts:24](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L24)

#### Inherited from

[`Component`](../../../core/component/classes/Component.md).[`name`](../../../core/component/classes/Component.md#name)

***

### ownsGeometry

> **ownsGeometry**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L57)

资源所有权标记。
默认 false：glTF 实例会共享同一份 geometry/material，组件销毁时绝不能触碰；
只有"自己 new 出来、确定独占"的资源才应置为 true。

***

### ownsMaterial

> **ownsMaterial**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L58)

***

### renderingGroupId

> **renderingGroupId**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:50](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L50)

***

### renderOrder

> **renderOrder**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:49](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L49)

***

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L25)

#### Inherited from

[`Component`](../../../core/component/classes/Component.md).[`type`](../../../core/component/classes/Component.md#type)

## Accessors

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

***

### localAabb

#### Get Signature

> **get** **localAabb**(): [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/graphic/graphic-component.ts:176](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L176)

阴影范围计算用 AABB（本地空间）。
语义同 [localBoundingSphere](#localboundingsphere)：默认取几何体，实例化组件覆盖为聚合包围盒。

##### Returns

[`Aabb`](../../../math/aabb/classes/Aabb.md)

***

### localBoundingSphere

#### Get Signature

> **get** **localBoundingSphere**(): [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/graphic/graphic-component.ts:168](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L168)

剔除用包围球（本地空间）。
默认取几何体的模型包围球；实例化组件覆盖为"全部实例聚合"的包围球，
从而保持几何体的包围体语义不被污染。

##### Returns

[`Sphere`](../../../math/sphere/classes/Sphere.md)

***

### passMaterials

#### Get Signature

> **get** **passMaterials**(): readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L82)

额外绘制趟材质（只读视图）

##### Returns

readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

***

### pickable

#### Get Signature

> **get** **pickable**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:130](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L130)

是否参与射线 / 交互查询（默认 `true`）。

##### Remarks

与 [visible](#visible) 正交，是本库三个独立开关中的一个：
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

***

### renderable

#### Get Signature

> **get** **renderable**(): [`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

Defined in: [src/graphic/graphic-component.ts:159](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L159)

本次绘制的顶点输入源。
默认直接使用几何体；实例化组件覆盖为"几何体 + 实例缓冲"的组合对象，
渲染层因此无需感知实例化细节。

##### Returns

[`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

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

***

### clearPassMaterials()

> **clearPassMaterials**(): `void`

Defined in: [src/graphic/graphic-component.ts:98](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L98)

#### Returns

`void`

***

### destroy()

> **destroy**(): `void`

Defined in: [src/graphic/graphic-component.ts:181](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L181)

按所有权标记释放独占的 geometry/material；共享资源不受影响

#### Returns

`void`

#### Overrides

[`Component`](../../../core/component/classes/Component.md).[`destroy`](../../../core/component/classes/Component.md#destroy)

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

[`Component`](../../../core/component/classes/Component.md).[`onAttach`](../../../core/component/classes/Component.md#onattach)

***

### onDetach()

> **onDetach**(): `void`

Defined in: [src/core/component.ts:38](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L38)

#### Returns

`void`

#### Inherited from

[`Component`](../../../core/component/classes/Component.md).[`onDetach`](../../../core/component/classes/Component.md#ondetach)

***

### removePassMaterial()

> **removePassMaterial**(`material`): `void`

Defined in: [src/graphic/graphic-component.ts:92](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L92)

#### Parameters

##### material

[`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

#### Returns

`void`
