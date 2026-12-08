[**luli.js API文档**](../../../../README.md)

***

[luli.js API文档](../../../../modules.md) / [core/frame-graph/frame-graph-stats](../README.md) / mergeFrameGraphStats

# Function: mergeFrameGraphStats()

> **mergeFrameGraphStats**(`snapshots`): [`FrameGraphStatsSnapshot`](../interfaces/FrameGraphStatsSnapshot.md)

Defined in: [src/core/frame-graph/frame-graph-stats.ts:191](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/core/frame-graph/frame-graph-stats.ts#L191)

合并多份快照（多视口用：各计数字段求和、取最大帧号）。

## Parameters

### snapshots

readonly [`FrameGraphStatsSnapshot`](../interfaces/FrameGraphStatsSnapshot.md)[]

快照数组

## Returns

[`FrameGraphStatsSnapshot`](../interfaces/FrameGraphStatsSnapshot.md)

合并后的快照
