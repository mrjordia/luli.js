[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [camera/abstract-frustum-camera-component](../README.md) / AbstractFrustumCameraComponent

# Abstract Class: AbstractFrustumCameraComponent

Defined in: [src/camera/abstract-frustum-camera-component.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L24)

带视锥参数的相机抽象基类（透视 / 正交相机的共同父类）。

## Remarks

在 [AbstractCameraComponent](../../abstract-camera-component/classes/AbstractCameraComponent.md) 基础上增加 `near` / `far` / `aspect`；
任一参数变化都会把 `needUpdate` 置为 true，以触发投影矩阵重算。

## Extends

- [`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md)

## Extended by

- [`OrthographicCameraComponent`](../../orthographic-camera-component/classes/OrthographicCameraComponent.md)
- [`PerspectiveCameraComponent`](../../perspective-camera-component/classes/PerspectiveCameraComponent.md)

## Constructors

### Constructor

> **new AbstractFrustumCameraComponent**(`config?`): `AbstractFrustumCameraComponent`

Defined in: [src/camera/abstract-frustum-camera-component.ts:30](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L30)

#### Parameters

##### config?

[`AbstractFrustumCameraComponentConfig`](../interfaces/AbstractFrustumCameraComponentConfig.md) = `{}`

#### Returns

`AbstractFrustumCameraComponent`

#### Overrides

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`constructor`](../../abstract-camera-component/classes/AbstractCameraComponent.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/component.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L27)

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`enabled`](../../abstract-camera-component/classes/AbstractCameraComponent.md#enabled)

***

### entity

> **entity**: [`Entity`](../../../core/entity/classes/Entity.md) \| `null` = `null`

Defined in: [src/core/component.ts:26](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L26)

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`entity`](../../abstract-camera-component/classes/AbstractCameraComponent.md#entity)

***

### frustum

> `readonly` **frustum**: [`Frustum`](../../../math/frustum/classes/Frustum.md)

Defined in: [src/camera/abstract-camera-component.ts:38](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L38)

当前视锥（由 View-Projection 推导，用于剔除）。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`frustum`](../../abstract-camera-component/classes/AbstractCameraComponent.md#frustum)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/component.ts:23](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L23)

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`id`](../../abstract-camera-component/classes/AbstractCameraComponent.md#id)

***

### inverseProjectionMatrix

> `readonly` **inverseProjectionMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:33](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L33)

投影矩阵的逆（用于反投影重建射线）。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`inverseProjectionMatrix`](../../abstract-camera-component/classes/AbstractCameraComponent.md#inverseprojectionmatrix)

***

### inverseViewMatrix

> `readonly` **inverseViewMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:29](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L29)

视图矩阵的逆（相机 → 世界空间）。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`inverseViewMatrix`](../../abstract-camera-component/classes/AbstractCameraComponent.md#inverseviewmatrix)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/component.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L24)

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`name`](../../abstract-camera-component/classes/AbstractCameraComponent.md#name)

***

### needUpdate

> **needUpdate**: `boolean` = `true`

Defined in: [src/camera/abstract-camera-component.ts:41](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L41)

是否需要重算相机矩阵（投影参数或变换变化时置 true）。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`needUpdate`](../../abstract-camera-component/classes/AbstractCameraComponent.md#needupdate)

***

### projectionMatrix

> `readonly` **projectionMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:31](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L31)

投影矩阵（相机 → 裁剪空间）。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`projectionMatrix`](../../abstract-camera-component/classes/AbstractCameraComponent.md#projectionmatrix)

***

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L25)

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`type`](../../abstract-camera-component/classes/AbstractCameraComponent.md#type)

***

### viewMatrix

> `readonly` **viewMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L27)

视图矩阵（世界 → 相机空间）。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`viewMatrix`](../../abstract-camera-component/classes/AbstractCameraComponent.md#viewmatrix)

***

### viewProjectionMatrix

> `readonly` **viewProjectionMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L35)

视图-投影矩阵（`projection * view`，世界 → 裁剪空间）。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`viewProjectionMatrix`](../../abstract-camera-component/classes/AbstractCameraComponent.md#viewprojectionmatrix)

## Accessors

### aspect

#### Get Signature

> **get** **aspect**(): `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:60](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L60)

宽高比（宽 / 高；设置时校验 > 0 并触发重算）

##### Returns

`number`

#### Set Signature

> **set** **aspect**(`aspectRatio`): `void`

Defined in: [src/camera/abstract-frustum-camera-component.ts:64](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L64)

##### Parameters

###### aspectRatio

`number`

##### Returns

`void`

***

### far

#### Get Signature

> **get** **far**(): `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:49](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L49)

远裁剪面距离（设置时校验 > 0 并触发重算）

##### Returns

`number`

#### Set Signature

> **set** **far**(`far`): `void`

Defined in: [src/camera/abstract-frustum-camera-component.ts:53](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L53)

##### Parameters

###### far

`number`

##### Returns

`void`

***

### near

#### Get Signature

> **get** **near**(): `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:38](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L38)

近裁剪面距离（设置时校验 > 0 并触发重算）

##### Returns

`number`

#### Set Signature

> **set** **near**(`near`): `void`

Defined in: [src/camera/abstract-frustum-camera-component.ts:42](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L42)

##### Parameters

###### near

`number`

##### Returns

`void`

## Methods

### destroy()

> **destroy**(): `void`

Defined in: [src/core/component.ts:46](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L46)

释放组件资源；由 Entity.destroy() 级联调用。
共享资源（geometry/material）默认不由组件销毁，由资产所有者负责。

#### Returns

`void`

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`destroy`](../../abstract-camera-component/classes/AbstractCameraComponent.md#destroy)

***

### onAttach()

> **onAttach**(`entity`): `void`

Defined in: [src/core/component.ts:34](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L34)

#### Parameters

##### entity

[`Entity`](../../../core/entity/classes/Entity.md)

#### Returns

`void`

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`onAttach`](../../abstract-camera-component/classes/AbstractCameraComponent.md#onattach)

***

### onDetach()

> **onDetach**(): `void`

Defined in: [src/core/component.ts:38](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L38)

#### Returns

`void`

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`onDetach`](../../abstract-camera-component/classes/AbstractCameraComponent.md#ondetach)

***

### updateMatrices()

> **updateMatrices**(): `void`

Defined in: [src/camera/abstract-camera-component.ts:67](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L67)

按需重算视图矩阵、投影矩阵及其派生矩阵与视锥。

#### Returns

`void`

#### Remarks

同时考虑 `needUpdate` 与实体世界矩阵版本号（`worldVersion`）变化，
因此"仅移动相机"也能触发视图矩阵刷新。

#### Inherited from

[`AbstractCameraComponent`](../../abstract-camera-component/classes/AbstractCameraComponent.md).[`updateMatrices`](../../abstract-camera-component/classes/AbstractCameraComponent.md#updatematrices)
