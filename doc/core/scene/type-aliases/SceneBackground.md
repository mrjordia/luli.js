[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [core/scene](../README.md) / SceneBackground

# Type Alias: SceneBackground

> **SceneBackground** = \{ `type`: `"environment"`; \} \| \{ `texture`: [`AbstractTexture`](../../../texture/abstract-texture/classes/AbstractTexture.md); `type`: `"cube"`; \}

Defined in: [src/core/scene.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/scene.ts#L35)

- `environment`：用 `scene.config.environment.specularCube`（mip0 = 原始 equirect→cube）；
- `cube`：直接用给定的立方体贴图。

`null`（默认）= 不画天空，保留清屏色。
equirect 需先经 `EnvironmentRegistry` 转成 cube —— 不在渲染期做转换。
