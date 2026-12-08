[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [shader/shader-preprocessor](../README.md) / ShaderPreprocessor

# Class: ShaderPreprocessor

Defined in: [src/shader/shader-preprocessor.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-preprocessor.ts#L13)

着色器预处理器：解析 `#ifdef / #ifndef / #define` 等宏指令，生成最终 WGSL 源码。

## Constructors

### Constructor

> **new ShaderPreprocessor**(): `ShaderPreprocessor`

#### Returns

`ShaderPreprocessor`

## Methods

### process()

> `static` **process**(`source`, `defines?`, `shaderPublic?`): `string`

Defined in: [src/shader/shader-preprocessor.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-preprocessor.ts#L27)

#### Parameters

##### source

`string`

##### defines?

[`ShaderDefineSet`](../type-aliases/ShaderDefineSet.md) = `...`

##### shaderPublic?

[`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`ShaderPublic`](../../shader-public/classes/ShaderPublic.md)\> = `null`

#### Returns

`string`
