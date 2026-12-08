[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/scene](../README.md) / SceneConfig

# Interface: SceneConfig

Defined in: [src/core/scene.ts:43](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L43)

场景配置。

## Properties

### background?

> `optional` **background?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`SceneBackground`](../type-aliases/SceneBackground.md)\>

Defined in: [src/core/scene.ts:53](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L53)

天空盒（Phase 4）；`null` = 不画（保留清屏色）。

***

### environment?

> `optional` **environment?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`Environment`](../../../environment/environment/classes/Environment.md)\>

Defined in: [src/core/scene.ts:51](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L51)

全局环境（IBL，ADR-0003）：`null` = 不启用（既有示例零变化）。

由 `EnvironmentRegistry` 生成；材质侧还需 `useEnvironment = true` 才会使用。

***

### environmentRotation?

> `optional` **environmentRotation?**: `number`

Defined in: [src/core/scene.ts:60](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L60)

环境（IBL + 天空）绕 +Y 的旋转弧度（Phase 6）。默认 0。

只影响**采样方向**（SH / specular cube / 天空），不重新预过滤：
同一份 `Environment` 可被不同场景以不同朝向使用。

***

### fog

> **fog**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`FogConfig`](FogConfig.md)\>

Defined in: [src/core/scene.ts:45](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L45)

雾配置；null 表示无雾
