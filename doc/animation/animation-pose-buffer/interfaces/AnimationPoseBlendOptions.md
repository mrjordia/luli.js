[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [animation/animation-pose-buffer](../README.md) / AnimationPoseBlendOptions

# Interface: AnimationPoseBlendOptions

Defined in: [src/animation/animation-pose-buffer.ts:23](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/animation/animation-pose-buffer.ts#L23)

姿态混合选项。

## Properties

### maxLayerWeight?

> `optional` **maxLayerWeight?**: `number`

Defined in: [src/animation/animation-pose-buffer.ts:29](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/animation/animation-pose-buffer.ts#L29)

层权重上限，默认 1；小于 1 会截断层权重，大于 1 允许加法强调

***

### missingChannel?

> `optional` **missingChannel?**: [`ANIMATION_MISSING_CHANNEL_MODE`](../enumerations/ANIMATION_MISSING_CHANNEL_MODE.md)

Defined in: [src/animation/animation-pose-buffer.ts:25](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/animation/animation-pose-buffer.ts#L25)

缺失通道策略，默认 skip

***

### quaternionBlend?

> `optional` **quaternionBlend?**: [`AnimationQuaternionBlend`](../type-aliases/AnimationQuaternionBlend.md)

Defined in: [src/animation/animation-pose-buffer.ts:27](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/animation/animation-pose-buffer.ts#L27)

四元数混合方式，默认 slerp
