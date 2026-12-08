[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [camera/perspective-camera-component](../README.md) / PerspectiveCameraComponentConfig

# Interface: PerspectiveCameraComponentConfig

Defined in: [src/camera/perspective-camera-component.ts:9](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/perspective-camera-component.ts#L9)

透视相机配置。

## Extends

- [`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md)

## Properties

### aspect?

> `optional` **aspect?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:9](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L9)

宽高比（宽 / 高），默认 16/9

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`aspect`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#aspect)

***

### far?

> `optional` **far?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L13)

远裁剪面距离，默认 100

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`far`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#far)

***

### fovInRadian?

> `optional` **fovInRadian?**: `number`

Defined in: [src/camera/perspective-camera-component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/perspective-camera-component.ts#L11)

垂直视场角（弧度），默认 60°

***

### name?

> `optional` **name?**: `string`

Defined in: [src/core/component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L11)

组件名称（可选，便于调试与日志）。

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`name`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#name)

***

### near?

> `optional` **near?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L11)

近裁剪面距离，默认 0.1

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`near`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#near)
