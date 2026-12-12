[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/engine](../README.md) / EngineLifecycleListener

# Interface: EngineLifecycleListener

Defined in: [src/core/engine.ts:118](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L118)

引擎生命周期监听器（设备丢失 / 恢复 / 销毁）。

## Methods

### onDestroy()?

> `optional` **onDestroy**(): `void`

Defined in: [src/core/engine.ts:124](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L124)

引擎销毁时回调。

#### Returns

`void`

***

### onDeviceLost()?

> `optional` **onDeviceLost**(): `void`

Defined in: [src/core/engine.ts:120](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L120)

GPU 设备丢失时回调。

#### Returns

`void`

***

### onDeviceRestored()?

> `optional` **onDeviceRestored**(): `void`

Defined in: [src/core/engine.ts:122](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/engine.ts#L122)

GPU 设备恢复后回调。

#### Returns

`void`
