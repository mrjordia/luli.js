[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [camera/orthographic-camera-component](../README.md) / OrthographicCameraComponentConfig

# Interface: OrthographicCameraComponentConfig

Defined in: [src/camera/orthographic-camera-component.ts:8](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/orthographic-camera-component.ts#L8)

正交相机配置。

## Extends

- [`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md)

## Properties

### aspect?

> `optional` **aspect?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:9](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/abstract-frustum-camera-component.ts#L9)

宽高比（宽 / 高），默认 16/9

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`aspect`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#aspect)

***

### bottom?

> `optional` **bottom?**: `number`

Defined in: [src/camera/orthographic-camera-component.ts:16](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/orthographic-camera-component.ts#L16)

下边界，默认 -1

***

### far?

> `optional` **far?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:13](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/abstract-frustum-camera-component.ts#L13)

远裁剪面距离，默认 100

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`far`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#far)

***

### left?

> `optional` **left?**: `number`

Defined in: [src/camera/orthographic-camera-component.ts:10](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/orthographic-camera-component.ts#L10)

左边界，默认 -1

***

### name?

> `optional` **name?**: `string`

Defined in: [src/core/component.ts:11](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/component.ts#L11)

组件名称（可选，便于调试与日志）。

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`name`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#name)

***

### near?

> `optional` **near?**: `number`

Defined in: [src/camera/abstract-frustum-camera-component.ts:11](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/abstract-frustum-camera-component.ts#L11)

近裁剪面距离，默认 0.1

#### Inherited from

[`AbstractFrustumCameraComponentConfig`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md).[`near`](../../abstract-frustum-camera-component/interfaces/AbstractFrustumCameraComponentConfig.md#near)

***

### right?

> `optional` **right?**: `number`

Defined in: [src/camera/orthographic-camera-component.ts:12](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/orthographic-camera-component.ts#L12)

右边界，默认 1

***

### top?

> `optional` **top?**: `number`

Defined in: [src/camera/orthographic-camera-component.ts:14](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/camera/orthographic-camera-component.ts#L14)

上边界，默认 1
