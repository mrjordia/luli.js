[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [graphic/lod-mesh-component](../README.md) / LODMeshComponent

# Class: LODMeshComponent

Defined in: [src/graphic/lod-mesh-component.ts:59](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L59)

LOD 网格组件。

设计要点：
 - **级别是每视口派生值**：`selectLOD(viewZ)` 只影响"紧接着的那次读取"，
   渲染系统必须在同一次迭代内先选择再读 `material` / `renderable`；
 - `localBoundingSphere` / `localAabb` 返回**全部级别的并集**，
   使剔除与空间索引不随切级抖动；
 - 距离口径复用 `RenderSystem` 的视图空间 Z（与雾一致）；
 - 与 `MeshComponent` 的差别：后者单几何单材质，本组件持有"多套 (geometry, material)"。

## Extends

- [`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md)

## Implements

- [`LODSelectable`](../interfaces/LODSelectable.md)

## Constructors

### Constructor

> **new LODMeshComponent**(`config`): `LODMeshComponent`

Defined in: [src/graphic/lod-mesh-component.ts:73](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L73)

#### Parameters

##### config

`Partial`\<[`LODMeshComponentConfig`](../interfaces/LODMeshComponentConfig.md)\> & `object`

#### Returns

`LODMeshComponent`

#### Overrides

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`constructor`](../../graphic-component/classes/GraphicComponent.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/component.ts:27](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L27)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`enabled`](../../graphic-component/classes/GraphicComponent.md#enabled)

***

### entity

> **entity**: [`Entity`](../../../core/entity/classes/Entity.md) \| `null` = `null`

Defined in: [src/core/component.ts:26](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L26)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`entity`](../../graphic-component/classes/GraphicComponent.md#entity)

***

### geometry

> **geometry**: [`AbstractGeometry`](../../../geometry/abstract-geometry/classes/AbstractGeometry.md)

Defined in: [src/graphic/graphic-component.ts:46](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L46)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`geometry`](../../graphic-component/classes/GraphicComponent.md#geometry)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/component.ts:23](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L23)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`id`](../../graphic-component/classes/GraphicComponent.md#id)

***

### material

> **material**: [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)

Defined in: [src/graphic/graphic-component.ts:47](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L47)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`material`](../../graphic-component/classes/GraphicComponent.md#material)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/component.ts:24](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L24)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`name`](../../graphic-component/classes/GraphicComponent.md#name)

***

### onLevelChanged?

> `optional` **onLevelChanged?**: (`level`) => `void`

Defined in: [src/graphic/lod-mesh-component.ts:66](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L66)

级别变化回调

#### Parameters

##### level

`number`

#### Returns

`void`

***

### ownsGeometry

> **ownsGeometry**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L57)

资源所有权标记。
默认 false：glTF 实例会共享同一份 geometry/material，组件销毁时绝不能触碰；
只有"自己 new 出来、确定独占"的资源才应置为 true。

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`ownsGeometry`](../../graphic-component/classes/GraphicComponent.md#ownsgeometry)

***

### ownsMaterial

> **ownsMaterial**: `boolean` = `false`

Defined in: [src/graphic/graphic-component.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L58)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`ownsMaterial`](../../graphic-component/classes/GraphicComponent.md#ownsmaterial)

***

### renderingGroupId

> **renderingGroupId**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:50](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L50)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`renderingGroupId`](../../graphic-component/classes/GraphicComponent.md#renderinggroupid)

***

### renderOrder

> **renderOrder**: `number` = `0`

Defined in: [src/graphic/graphic-component.ts:49](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L49)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`renderOrder`](../../graphic-component/classes/GraphicComponent.md#renderorder)

***

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L25)

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`type`](../../graphic-component/classes/GraphicComponent.md#type)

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

#### Inherited from

[`BaseLineComponent`](../../base-line-component/classes/BaseLineComponent.md).[`castShadow`](../../base-line-component/classes/BaseLineComponent.md#castshadow)

***

### hysteresis

#### Get Signature

> **get** **hysteresis**(): `number`

Defined in: [src/graphic/lod-mesh-component.ts:94](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L94)

滞回系数

##### Returns

`number`

***

### level

#### Get Signature

> **get** **level**(): `number`

Defined in: [src/graphic/lod-mesh-component.ts:84](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L84)

当前级别下标

##### Returns

`number`

***

### levels

#### Get Signature

> **get** **levels**(): readonly [`LODLevel`](../interfaces/LODLevel.md)[]

Defined in: [src/graphic/lod-mesh-component.ts:89](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L89)

级别列表（只读）

##### Returns

readonly [`LODLevel`](../interfaces/LODLevel.md)[]

***

### localAabb

#### Get Signature

> **get** **localAabb**(): [`Aabb`](../../../math/aabb/classes/Aabb.md)

Defined in: [src/graphic/lod-mesh-component.ts:155](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L155)

阴影范围计算用 AABB（本地空间）。
语义同 [localBoundingSphere](../../graphic-component/classes/GraphicComponent.md#localboundingsphere)：默认取几何体，实例化组件覆盖为聚合包围盒。

##### Returns

[`Aabb`](../../../math/aabb/classes/Aabb.md)

#### Overrides

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`localAabb`](../../graphic-component/classes/GraphicComponent.md#localaabb)

***

### localBoundingSphere

#### Get Signature

> **get** **localBoundingSphere**(): [`Sphere`](../../../math/sphere/classes/Sphere.md)

Defined in: [src/graphic/lod-mesh-component.ts:150](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L150)

剔除用包围球（本地空间）。
默认取几何体的模型包围球；实例化组件覆盖为"全部实例聚合"的包围球，
从而保持几何体的包围体语义不被污染。

##### Returns

[`Sphere`](../../../math/sphere/classes/Sphere.md)

#### Overrides

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`localBoundingSphere`](../../graphic-component/classes/GraphicComponent.md#localboundingsphere)

***

### passMaterials

#### Get Signature

> **get** **passMaterials**(): readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

Defined in: [src/graphic/graphic-component.ts:82](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L82)

额外绘制趟材质（只读视图）

##### Returns

readonly [`AbstractMaterial`](../../../material/abstract-material/classes/AbstractMaterial.md)[]

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`passMaterials`](../../graphic-component/classes/GraphicComponent.md#passmaterials)

***

### pickable

#### Get Signature

> **get** **pickable**(): `boolean`

Defined in: [src/graphic/graphic-component.ts:130](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L130)

是否参与射线 / 交互查询（默认 `true`）。

##### Remarks

与 [visible](../../graphic-component/classes/GraphicComponent.md#visible) 正交，是本库三个独立开关中的一个：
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

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`pickable`](../../graphic-component/classes/GraphicComponent.md#pickable)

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

[`BaseLineComponent`](../../base-line-component/classes/BaseLineComponent.md).[`receiveShadow`](../../base-line-component/classes/BaseLineComponent.md#receiveshadow)

***

### renderable

#### Get Signature

> **get** **renderable**(): [`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

Defined in: [src/graphic/lod-mesh-component.ts:146](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L146)

本次绘制的顶点输入源。
默认直接使用几何体；实例化组件覆盖为"几何体 + 实例缓冲"的组合对象，
渲染层因此无需感知实例化细节。

##### Returns

[`RenderableGeometry`](../../../geometry/renderable-geometry/interfaces/RenderableGeometry.md)

#### Overrides

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`renderable`](../../graphic-component/classes/GraphicComponent.md#renderable)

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

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`visible`](../../graphic-component/classes/GraphicComponent.md#visible)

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

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`addPassMaterial`](../../graphic-component/classes/GraphicComponent.md#addpassmaterial)

***

### clearPassMaterials()

> **clearPassMaterials**(): `void`

Defined in: [src/graphic/graphic-component.ts:98](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/graphic-component.ts#L98)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`clearPassMaterials`](../../graphic-component/classes/GraphicComponent.md#clearpassmaterials)

***

### destroy()

> **destroy**(): `void`

Defined in: [src/graphic/lod-mesh-component.ts:196](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L196)

释放状态的只是缓存标记；级别几何体 / 材质默认共享，由资产所有者管理

#### Returns

`void`

#### Overrides

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`destroy`](../../graphic-component/classes/GraphicComponent.md#destroy)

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

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`onAttach`](../../graphic-component/classes/GraphicComponent.md#onattach)

***

### onDetach()

> **onDetach**(): `void`

Defined in: [src/core/component.ts:38](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L38)

#### Returns

`void`

#### Inherited from

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`onDetach`](../../graphic-component/classes/GraphicComponent.md#ondetach)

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

[`GraphicComponent`](../../graphic-component/classes/GraphicComponent.md).[`removePassMaterial`](../../graphic-component/classes/GraphicComponent.md#removepassmaterial)

***

### selectLOD()

> **selectLOD**(`viewZ`): `void`

Defined in: [src/graphic/lod-mesh-component.ts:104](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/graphic/lod-mesh-component.ts#L104)

按视图空间 Z 选级（`viewZ` 为**负值**，与 `RenderSystem` 口径一致）。

只影响随后的 getter 读取；不写回任何全局状态，因此同一帧两个视口
可以各自得到自己的级别（调用方必须"选择后立即读取"）。

#### Parameters

##### viewZ

`number`

#### Returns

`void`

#### Implementation of

[`LODSelectable`](../interfaces/LODSelectable.md).[`selectLOD`](../interfaces/LODSelectable.md#selectlod)
