[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [shader/shader-public](../README.md) / ShaderPublic

# Class: ShaderPublic

Defined in: [src/shader/shader-public.ts:22](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-public.ts#L22)

着色器公共资源：提供模板替换所需的公共绑定 / 键（实现 [DestroyableResource](../../../util/destroyable/interfaces/DestroyableResource.md)）。

## Implements

- [`DestroyableResource`](../../../util/destroyable/interfaces/DestroyableResource.md)

## Constructors

### Constructor

> **new ShaderPublic**(...`items`): `ShaderPublic`

Defined in: [src/shader/shader-public.ts:26](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-public.ts#L26)

#### Parameters

##### items

...\[`string`, `string` \| `number`\][]

#### Returns

`ShaderPublic`

## Methods

### destroy()

> **destroy**(): `void`

Defined in: [src/shader/shader-public.ts:79](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-public.ts#L79)

#### Returns

`void`

#### Implementation of

[`DestroyableResource`](../../../util/destroyable/interfaces/DestroyableResource.md).[`destroy`](../../../util/destroyable/interfaces/DestroyableResource.md#destroy)

***

### get()

> **get**(`key`): `string` \| `number`

Defined in: [src/shader/shader-public.ts:67](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-public.ts#L67)

#### Parameters

##### key

`string`

#### Returns

`string` \| `number`

***

### set()

> **set**(`key`, `value`): `void`

Defined in: [src/shader/shader-public.ts:71](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-public.ts#L71)

#### Parameters

##### key

`string`

##### value

`string` \| `number`

#### Returns

`void`
