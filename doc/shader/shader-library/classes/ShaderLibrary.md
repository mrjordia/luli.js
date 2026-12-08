[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [shader/shader-library](../README.md) / ShaderLibrary

# Class: ShaderLibrary

Defined in: [src/shader/shader-library.ts:84](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-library.ts#L84)

着色器库：注册 / 查询命名的 WGSL 着色器源。

## Constructors

### Constructor

> **new ShaderLibrary**(): `ShaderLibrary`

#### Returns

`ShaderLibrary`

## Methods

### getShaderSource()

> `static` **getShaderSource**(`key`): `string` \| `undefined`

Defined in: [src/shader/shader-library.ts:172](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-library.ts#L172)

#### Parameters

##### key

`string`

#### Returns

`string` \| `undefined`

***

### initBuiltins()

> `static` **initBuiltins**(): `void`

Defined in: [src/shader/shader-library.ts:87](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-library.ts#L87)

#### Returns

`void`

***

### registerShaderSource()

> `static` **registerShaderSource**(`key`, `code`): `void`

Defined in: [src/shader/shader-library.ts:168](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-library.ts#L168)

#### Parameters

##### key

`string`

##### code

`string`

#### Returns

`void`
