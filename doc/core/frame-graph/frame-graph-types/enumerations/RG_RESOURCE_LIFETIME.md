[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/frame-graph/frame-graph-types](../README.md) / RG\_RESOURCE\_LIFETIME

# Enumeration: RG\_RESOURCE\_LIFETIME

Defined in: [src/core/frame-graph/frame-graph-types.ts:13](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/frame-graph/frame-graph-types.ts#L13)

资源生命周期（ADR-0002 §5.1）。

## Enumeration Members

### EXTERNAL

> **EXTERNAL**: `"external"`

Defined in: [src/core/frame-graph/frame-graph-types.ts:19](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/frame-graph/frame-graph-types.ts#L19)

外部注入（Canvas / CanvasGroup 目标 / 用户 RT），清屏不由本图接管。

***

### PERSISTENT

> **PERSISTENT**: `"persistent"`

Defined in: [src/core/frame-graph/frame-graph-types.ts:17](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/frame-graph/frame-graph-types.ts#L17)

跨帧保留（TAA 历史、曝光适应）。

***

### TRANSIENT

> **TRANSIENT**: `"transient"`

Defined in: [src/core/frame-graph/frame-graph-types.ts:15](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/frame-graph/frame-graph-types.ts#L15)

帧内有效，可被别名复用。
