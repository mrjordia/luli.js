[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/system/light-selection](../README.md) / LightSelectionOptions

# Interface: LightSelectionOptions

Defined in: [src/core/system/light-selection.ts:31](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/light-selection.ts#L31)

灯预算选择的输入。

## Properties

### budget

> **budget**: `number`

Defined in: [src/core/system/light-selection.ts:39](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/light-selection.ts#L39)

预算（槽位数，通常 `MAX_LIGHTS`）

***

### cameraPosition

> **cameraPosition**: [`Vector3`](../../../../math/vector3/classes/Vector3.md) \| `null`

Defined in: [src/core/system/light-selection.ts:35](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/light-selection.ts#L35)

相机世界位置；`null` 表示无相机上下文（退化为按收集顺序取前 N）

***

### frustum

> **frustum**: [`Frustum`](../../../../math/frustum/classes/Frustum.md) \| `null`

Defined in: [src/core/system/light-selection.ts:37](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/light-selection.ts#L37)

相机视锥；`null` 表示不做粗筛

***

### hysteresis

> **hysteresis**: `number`

Defined in: [src/core/system/light-selection.ts:43](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/light-selection.ts#L43)

迟滞系数（0 ~ 1）；0 表示无迟滞

***

### lights

> **lights**: readonly [`AbstractLightComponent`](../../../../light/abstract-light-component/classes/AbstractLightComponent.md)[]

Defined in: [src/core/system/light-selection.ts:33](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/light-selection.ts#L33)

本帧收集到的全部灯（`LightSystem.currentLights`）

***

### previous

> **previous**: `ReadonlySet`\<`string`\> \| `null`

Defined in: [src/core/system/light-selection.ts:41](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/system/light-selection.ts#L41)

上一帧入选的灯 id（迟滞用）
