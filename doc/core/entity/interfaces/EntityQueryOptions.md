[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/entity](../README.md) / EntityQueryOptions

# Interface: EntityQueryOptions

Defined in: [src/core/entity.ts:12](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L12)

实体查询条件。

## Properties

### componentTypes?

> `optional` **componentTypes?**: [`COMPONENT_TYPE`](../../../constant/enumerations/COMPONENT_TYPE.md)[]

Defined in: [src/core/entity.ts:16](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L16)

需同时具备的组件类型集合（可选）

***

### name?

> `optional` **name?**: `string`

Defined in: [src/core/entity.ts:14](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L14)

按名称精确匹配（可选）

***

### recursive?

> `optional` **recursive?**: `boolean`

Defined in: [src/core/entity.ts:18](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/core/entity.ts#L18)

是否递归查询子实体，默认 true
