[**luli.js API文档**](../../README.md)

***

[luli.js API文档](../../modules.md) / [constant](../README.md) / CAMERA\_BINDING\_INDEX

# Enumeration: CAMERA\_BINDING\_INDEX

Defined in: [src/constant.ts:388](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L388)

Camera BindGroup（`@group(0)`）内的 binding 索引。

## Enumeration Members

### FOG

> **FOG**: `1`

Defined in: [src/constant.ts:395](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L395)

雾参数 UBO。
放在 camera 组内而不是新增 bind group：默认 `maxBindGroups = 4`
已被 camera/light/transform/material 用满。

***

### OUTPUT

> **OUTPUT**: `2`

Defined in: [src/constant.ts:397](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L397)

输出变换 UBO：exposure / toneMapping / flags（16B）

***

### VIEW\_PROJECTION\_MATRIX

> **VIEW\_PROJECTION\_MATRIX**: `0`

Defined in: [src/constant.ts:389](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L389)
