[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/hook/hook-registry](../README.md) / HookHandle

# Interface: HookHandle

Defined in: src/core/hook/hook-registry.ts:88

钩子句柄：注册后返回，用于运行时开关与注销。

## Extended by

- [`HookEntryView`](HookEntryView.md)

## Properties

### enabled

> **enabled**: `boolean`

Defined in: src/core/hook/hook-registry.ts:98

启用状态；置为 `false` 后跳过派发，但保留注册。

***

### id

> `readonly` **id**: `string`

Defined in: src/core/hook/hook-registry.ts:90

唯一标识。

***

### name

> `readonly` **name**: `string`

Defined in: src/core/hook/hook-registry.ts:92

名称。

***

### order

> `readonly` **order**: `number`

Defined in: src/core/hook/hook-registry.ts:96

相位内执行顺序。

***

### phase

> `readonly` **phase**: [`HOOK_PHASE`](../../hook-phase/enumerations/HOOK_PHASE.md)

Defined in: src/core/hook/hook-registry.ts:94

派发相位。

## Methods

### dispose()

> **dispose**(): `void`

Defined in: src/core/hook/hook-registry.ts:100

注销钩子；重复调用无副作用。

#### Returns

`void`
