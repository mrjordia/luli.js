[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [environment/pmrem](../README.md) / cubeFaceDirection

# Function: cubeFaceDirection()

> **cubeFaceDirection**(`face`, `u`, `v`): [`Vec3`](../type-aliases/Vec3.md)

Defined in: [src/environment/pmrem.ts:34](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/environment/pmrem.ts#L34)

面内 uv（`-1..1`）转方向（与 `AbstractCubeTexture` 完全一致）。

## Parameters

### face

[`CubeFaceIndex`](../type-aliases/CubeFaceIndex.md)

cube face 索引

### u

`number`

面内 u（`-1..1`）

### v

`number`

面内 v（`-1..1`）

## Returns

[`Vec3`](../type-aliases/Vec3.md)

方向向量（单位化前）
