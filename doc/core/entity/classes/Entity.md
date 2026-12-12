[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/entity](../README.md) / Entity

# Class: Entity

Defined in: [src/core/entity.ts:30](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L30)

场景实体（Ecs 中的节点 / 对象）。

## Remarks

每个实体自带一个 [TransformComponent](../../transform-component/classes/TransformComponent.md)，并可挂载任意多个 [Component](../../component/classes/Component.md)。
支持父子层级（[Entity.add](#add)/[Entity.remove](#remove)），世界矩阵由 `TransformSystem` 每帧计算。
组件增删 / 子树增删会触发所属场景的结构版本号自增（`Scene.revision`）。

## Constructors

### Constructor

> **new Entity**(`name`): `Entity`

Defined in: [src/core/entity.ts:97](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L97)

#### Parameters

##### name

`string`

#### Returns

`Entity`

## Properties

### children

> **children**: `Entity`[] = `[]`

Defined in: [src/core/entity.ts:35](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L35)

***

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/entity.ts:36](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L36)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/entity.ts:32](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L32)

***

### name

> **name**: `string` = `'Entity'`

Defined in: [src/core/entity.ts:33](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L33)

***

### parent

> **parent**: `Entity` \| `null` = `null`

Defined in: [src/core/entity.ts:34](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L34)

***

### pickable

> **pickable**: `boolean` = `true`

Defined in: [src/core/entity.ts:46](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L46)

是否参与射线 / 交互查询（默认 `true`，按祖先链 AND 级联）。

#### Remarks

与 [enabled](#enabled) 正交：`enabled = false` 时整棵子树既不渲染也不可拾取；
`pickable = false` 只让整棵子树"看得见但点不到"（一整棵 gizmo 树只需在根节点关闭）。
由 `core/raycast` 读取：线性遍历时直接剪枝子树，索引路径上逐候选检查祖先链。

## Accessors

### ownerScene

#### Get Signature

> **get** **ownerScene**(): [`Scene`](../../scene/classes/Scene.md) \| `null`

Defined in: [src/core/entity.ts:79](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L79)

所属场景；未加入任何场景时为 null

##### Returns

[`Scene`](../../scene/classes/Scene.md) \| `null`

***

### position

#### Get Signature

> **get** **position**(): [`Vector3`](../../../math/vector3/classes/Vector3.md)

Defined in: [src/core/entity.ts:61](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L61)

##### Returns

[`Vector3`](../../../math/vector3/classes/Vector3.md)

***

### rotation

#### Get Signature

> **get** **rotation**(): [`Quaternion`](../../../math/quaternion/classes/Quaternion.md)

Defined in: [src/core/entity.ts:64](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L64)

##### Returns

[`Quaternion`](../../../math/quaternion/classes/Quaternion.md)

***

### scale

#### Get Signature

> **get** **scale**(): [`Vector3`](../../../math/vector3/classes/Vector3.md)

Defined in: [src/core/entity.ts:67](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L67)

##### Returns

[`Vector3`](../../../math/vector3/classes/Vector3.md)

***

### transformComponent

#### Get Signature

> **get** **transformComponent**(): [`TransformComponent`](../../transform-component/classes/TransformComponent.md)

Defined in: [src/core/entity.ts:74](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L74)

##### Returns

[`TransformComponent`](../../transform-component/classes/TransformComponent.md)

***

### worldMatrix

#### Get Signature

> **get** **worldMatrix**(): [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/core/entity.ts:70](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L70)

##### Returns

[`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

## Methods

### add()

> **add**(`child`): `this`

Defined in: [src/core/entity.ts:155](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L155)

#### Parameters

##### child

`Entity`

#### Returns

`this`

***

### addComponent()

> **addComponent**(`component`): `this`

Defined in: [src/core/entity.ts:103](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L103)

#### Parameters

##### component

[`Component`](../../component/classes/Component.md)

#### Returns

`this`

***

### bindOwnerScene()

> **bindOwnerScene**(`scene`): `void`

Defined in: [src/core/entity.ts:90](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L90)

绑定 / 解绑所属场景，并递归覆盖整棵子树。

**内部 API**：由 `Scene.add` / `Scene.remove` / `Entity.add` / `Entity.remove` 调用，
调用方负责随后触发一次 `Scene.invalidate()`（避免逐节点重复自增版本号）。
递归是必要的：子树可能来自另一个场景（跨场景移动实体），必须整体改绑。

#### Parameters

##### scene

[`Scene`](../../scene/classes/Scene.md) \| `null`

#### Returns

`void`

***

### destroy()

> **destroy**(): `void`

Defined in: [src/core/entity.ts:184](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L184)

递归销毁实体：子实体 → 组件资源 → 从父实体移除。

#### Returns

`void`

***

### forEachComponent()

> **forEachComponent**(`visitor`): `void`

Defined in: [src/core/entity.ts:141](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L141)

遍历本实体挂载的全部组件（不复制、不分配数组）。

#### Parameters

##### visitor

(`component`) => `void`

访问回调，按 `Map` 的插入顺序调用

#### Returns

`void`

#### Remarks

供需要"枚举所有组件"的通用查询使用（如射线粗相位的线性遍历路径）；
业务代码通常应按 [COMPONENT\_TYPE](../../../constant/enumerations/COMPONENT_TYPE.md) 用 [getComponent](#getcomponent) 精确取用。
遍历期间不得增删组件（`Map` 的迭代语义不保证此时的行为）。

***

### getComponent()

> **getComponent**\<`T`\>(`type`): `T` \| `null`

Defined in: [src/core/entity.ts:114](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L114)

#### Type Parameters

##### T

`T` *extends* [`Component`](../../component/classes/Component.md)

#### Parameters

##### type

[`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

#### Returns

`T` \| `null`

***

### getComponentInHierarchy()

> **getComponentInHierarchy**\<`T`\>(`type`): `T` \| `null`

Defined in: [src/core/entity.ts:122](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L122)

沿当前实体到父链查找组件。
用于 glTF 多 primitive：Skeleton/Animation 挂在节点实体上，Mesh 挂在 primitive 子实体上。

#### Type Parameters

##### T

`T` *extends* [`Component`](../../component/classes/Component.md)

#### Parameters

##### type

[`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

#### Returns

`T` \| `null`

***

### remove()

> **remove**(`child`): `this`

Defined in: [src/core/entity.ts:167](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L167)

#### Parameters

##### child

`Entity`

#### Returns

`this`

***

### removeComponent()

> **removeComponent**(`type`): `this`

Defined in: [src/core/entity.ts:145](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L145)

#### Parameters

##### type

[`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

#### Returns

`this`

***

### update()

> **update**(`delta`): `void`

Defined in: [src/core/entity.ts:179](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L179)

#### Parameters

##### delta

`number`

#### Returns

`void`
