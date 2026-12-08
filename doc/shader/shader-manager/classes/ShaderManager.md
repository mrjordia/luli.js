[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [shader/shader-manager](../README.md) / ShaderManager

# Class: ShaderManager

Defined in: [src/shader/shader-manager.ts:9](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-manager.ts#L9)

着色器管理器：编译 / 缓存 GPU 着色器模块（含 WGSL 预处理与公共资源）。

## Constructors

### Constructor

> **new ShaderManager**(): `ShaderManager`

#### Returns

`ShaderManager`

## Methods

### get()

> `static` **get**(`shaderNames`, `defines?`, `shaderPublic?`): `string`

Defined in: [src/shader/shader-manager.ts:18](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-manager.ts#L18)

#### Parameters

##### shaderNames

`string`[]

##### defines?

`string`[]

##### shaderPublic?

[`ShaderPublic`](../../shader-public/classes/ShaderPublic.md)

#### Returns

`string`

***

### has()

> `static` **has**(`name`): `boolean`

Defined in: [src/shader/shader-manager.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-manager.ts#L35)

是否已注册指定着色器（用于外部着色器注册的前置校验）

#### Parameters

##### name

`string`

#### Returns

`boolean`

***

### initialize()

> `static` **initialize**(): `void`

Defined in: [src/shader/shader-manager.ts:12](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-manager.ts#L12)

#### Returns

`void`

***

### registerShader()

> `static` **registerShader**(`name`, `shader`): `void`

Defined in: [src/shader/shader-manager.ts:40](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/shader/shader-manager.ts#L40)

#### Parameters

##### name

`string`

##### shader

`string`

#### Returns

`void`
