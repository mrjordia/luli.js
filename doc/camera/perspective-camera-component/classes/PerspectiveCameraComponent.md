[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [camera/perspective-camera-component](../README.md) / PerspectiveCameraComponent

# Class: PerspectiveCameraComponent

Defined in: [src/camera/perspective-camera-component.ts:21](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/perspective-camera-component.ts#L21)

透视相机组件（近大远小，模拟真实投影）。

## Remarks

投影由 `fov`（垂直视场角，弧度）、`aspect`、`near`、`far` 决定（内部使用 `Algebra.MakePerspective`）。

## Extends

- [`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md)

## Constructors

### Constructor

> **new PerspectiveCameraComponent**(`config?`): `PerspectiveCameraComponent`

Defined in: [src/camera/perspective-camera-component.ts:25](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/perspective-camera-component.ts#L25)

#### Parameters

##### config?

[`PerspectiveCameraComponentConfig`](../interfaces/PerspectiveCameraComponentConfig.md) = `{}`

#### Returns

`PerspectiveCameraComponent`

#### Overrides

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`constructor`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#constructor)

## Properties

### enabled

> **enabled**: `boolean` = `true`

Defined in: [src/core/component.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L27)

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`enabled`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#enabled)

***

### entity

> **entity**: [`Entity`](../../../core/entity/classes/Entity.md) \| `null` = `null`

Defined in: [src/core/component.ts:26](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L26)

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`entity`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#entity)

***

### frustum

> `readonly` **frustum**: [`Frustum`](../../../math/frustum/classes/Frustum.md)

Defined in: [src/camera/abstract-camera-component.ts:38](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L38)

当前视锥（由 View-Projection 推导，用于剔除）。

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`frustum`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#frustum)

***

### id

> `readonly` **id**: `string`

Defined in: [src/core/component.ts:23](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L23)

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`id`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#id)

***

### inverseProjectionMatrix

> `readonly` **inverseProjectionMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:33](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L33)

投影矩阵的逆（用于反投影重建射线）。

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`inverseProjectionMatrix`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#inverseprojectionmatrix)

***

### inverseViewMatrix

> `readonly` **inverseViewMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:29](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L29)

视图矩阵的逆（相机 → 世界空间）。

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`inverseViewMatrix`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#inverseviewmatrix)

***

### name

> `readonly` **name**: `string`

Defined in: [src/core/component.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L24)

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`name`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#name)

***

### needUpdate

> **needUpdate**: `boolean` = `true`

Defined in: [src/camera/abstract-camera-component.ts:41](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L41)

是否需要重算相机矩阵（投影参数或变换变化时置 true）。

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`needUpdate`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#needupdate)

***

### projectionMatrix

> `readonly` **projectionMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:31](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L31)

投影矩阵（相机 → 裁剪空间）。

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`projectionMatrix`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#projectionmatrix)

***

### type

> `readonly` **type**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)

Defined in: [src/core/component.ts:25](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L25)

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`type`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#type)

***

### viewMatrix

> `readonly` **viewMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L27)

视图矩阵（世界 → 相机空间）。

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`viewMatrix`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#viewmatrix)

***

### viewProjectionMatrix

> `readonly` **viewProjectionMatrix**: [`Matrix44`](../../../math/matrix44/classes/Matrix44.md)

Defined in: [src/camera/abstract-camera-component.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-camera-component.ts#L35)

视图-投影矩阵（`projection * view`，世界 → 裁剪空间）。

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`viewProjectionMatrix`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#viewprojectionmatrix)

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

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`aspect`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#aspect)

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

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`far`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#far)

***

### fov

#### Get Signature

> **get** **fov**(): `number`

Defined in: [src/camera/perspective-camera-component.ts:31](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/perspective-camera-component.ts#L31)

垂直视场角（弧度）

##### Returns

`number`

#### Set Signature

> **set** **fov**(`fovInRadian`): `void`

Defined in: [src/camera/perspective-camera-component.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/perspective-camera-component.ts#L35)

##### Parameters

###### fovInRadian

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

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`near`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#near)

## Methods

### destroy()

> **destroy**(): `void`

Defined in: [src/core/component.ts:46](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L46)

释放组件资源；由 Entity.destroy() 级联调用。
共享资源（geometry/material）默认不由组件销毁，由资产所有者负责。

#### Returns

`void`

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`destroy`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#destroy)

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

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`onAttach`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#onattach)

***

### onDetach()

> **onDetach**(): `void`

Defined in: [src/core/component.ts:38](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L38)

#### Returns

`void`

#### Inherited from

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`onDetach`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#ondetach)

***

### setPerspectiveParams()

> **setPerspectiveParams**(`fovInRadian?`, `aspect?`, `near?`, `far?`): `void`

Defined in: [src/camera/perspective-camera-component.ts:47](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/perspective-camera-component.ts#L47)

一次性设置透视投影参数。

#### Parameters

##### fovInRadian?

`number` = `1.0471975`

垂直视场角（弧度），默认约 60°（1.0471975 rad）

##### aspect?

`number` = `...`

宽高比，默认 16/9

##### near?

`number` = `0.1`

近裁剪面距离，默认 0.1

##### far?

`number` = `1000`

远裁剪面距离，默认 1000

#### Returns

`void`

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

[`AbstractFrustumCameraComponent`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md).[`updateMatrices`](../../abstract-frustum-camera-component/classes/AbstractFrustumCameraComponent.md#updatematrices)
