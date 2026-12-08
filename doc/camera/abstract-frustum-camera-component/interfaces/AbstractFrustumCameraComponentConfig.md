[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [camera/abstract-frustum-camera-component](../README.md) / AbstractFrustumCameraComponentConfig

# Interface: AbstractFrustumCameraComponentConfig

Defined in: [src/camera/abstract-frustum-camera-component.ts:7](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L7)

视锥相机基础配置（透视 / 正交共用）。

## Extends

- [`AbstractCameraComponentConfig`](../../abstract-camera-component/interfaces/AbstractCameraComponentConfig.md)

## Extended by

- [`OrthographicCameraComponentConfig`](../../orthographic-camera-component/interfaces/OrthographicCameraComponentConfig.md)
- [`PerspectiveCameraComponentConfig`](../../perspective-camera-component/interfaces/PerspectiveCameraComponentConfig.md)

## Properties

### aspect?

> `optional` **aspect?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:9](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L9)

宽高比（宽 / 高），默认 16/9

***

### far?

> `optional` **far?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L13)

远裁剪面距离，默认 100

***

### name?

> `optional` **name?**: `string`

Defined in: [src/core/component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/component.ts#L11)

组件名称（可选，便于调试与日志）。

#### Inherited from

[`AbstractCameraComponentConfig`](../../abstract-camera-component/interfaces/AbstractCameraComponentConfig.md).[`name`](../../abstract-camera-component/interfaces/AbstractCameraComponentConfig.md#name)

***

### near?

> `optional` **near?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:11](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/camera/abstract-frustum-camera-component.ts#L11)

近裁剪面距离，默认 0.1
