[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/system/fog-uniform](../README.md) / resolveFog

# Function: resolveFog()

> **resolveFog**(`sceneFog`, `viewportFog`): [`Nullable`](../../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](../../../scene/interfaces/FogConfig.md)\>

Defined in: [src/core/system/fog-uniform.ts:24](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/fog-uniform.ts#L24)

解析实际生效的雾配置。
 - 视口未覆盖（undefined）→ 使用场景配置
 - 视口显式传 null → 该视口禁用雾
 - 视口传 FogConfig → 使用视口配置

## Parameters

### sceneFog

[`Nullable`](../../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](../../../scene/interfaces/FogConfig.md)\>

### viewportFog

[`Nullable`](../../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](../../../scene/interfaces/FogConfig.md)\>

## Returns

[`Nullable`](../../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](../../../scene/interfaces/FogConfig.md)\>
