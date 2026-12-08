[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/engine](../README.md) / EngineLifecycleListener

# Interface: EngineLifecycleListener

Defined in: [src/core/engine.ts:113](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L113)

引擎生命周期监听器（设备丢失 / 恢复 / 销毁）。

## Methods

### onDestroy()?

> `optional` **onDestroy**(): `void`

Defined in: [src/core/engine.ts:119](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L119)

引擎销毁时回调。

#### Returns

`void`

***

### onDeviceLost()?

> `optional` **onDeviceLost**(): `void`

Defined in: [src/core/engine.ts:115](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L115)

GPU 设备丢失时回调。

#### Returns

`void`

***

### onDeviceRestored()?

> `optional` **onDeviceRestored**(): `void`

Defined in: [src/core/engine.ts:117](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/engine.ts#L117)

GPU 设备恢复后回调。

#### Returns

`void`
