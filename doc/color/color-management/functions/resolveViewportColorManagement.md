[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [color/color-management](../README.md) / resolveViewportColorManagement

# Function: resolveViewportColorManagement()

> **resolveViewportColorManagement**(`engine`, `viewport?`): [`ResolvedColorManagementConfig`](../type-aliases/ResolvedColorManagementConfig.md)

Defined in: [src/color/color-management.ts:173](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/color/color-management.ts#L173)

视口级解析：Engine 配置为基，视口覆盖优先。
省略 `viewport` 时完全继承 Engine 配置。

## Parameters

### engine

[`ResolvedColorManagementConfig`](../type-aliases/ResolvedColorManagementConfig.md)

### viewport?

`Partial`\<[`ColorManagementConfig`](../interfaces/ColorManagementConfig.md)\>

## Returns

[`ResolvedColorManagementConfig`](../type-aliases/ResolvedColorManagementConfig.md)
