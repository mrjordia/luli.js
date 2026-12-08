[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [util/destroyable](../README.md) / isDestroyable

# Function: isDestroyable()

> **isDestroyable**(`resource`): `resource is DestroyableResource`

Defined in: [src/util/destroyable.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/util/destroyable.ts#L18)

判断对象是否实现 [DestroyableResource](../interfaces/DestroyableResource.md)（即拥有可调用的 `destroy()` 方法）。

## Parameters

### resource

`unknown`

待判定的任意值

## Returns

`resource is DestroyableResource`

若为可销毁资源则返回 `true`
