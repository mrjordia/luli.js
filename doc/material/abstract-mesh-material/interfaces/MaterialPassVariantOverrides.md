[**luli.js API文档**](../../../README.md)

***

[luli.js API文档](../../../modules.md) / [material/abstract-mesh-material](../README.md) / MaterialPassVariantOverrides

# Interface: MaterialPassVariantOverrides

Defined in: [src/material/abstract-mesh-material.ts:47](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L47)

绘制趟变体的覆盖项（`createPassVariant`）。
只包含"会影响管线状态 / 排序"的字段，贴图与几何共享。

## Properties

### blend?

> `optional` **blend?**: `boolean`

Defined in: [src/material/abstract-mesh-material.ts:51](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L51)

是否参与混合（mask 趟通常关闭）

***

### colorWrite?

> `optional` **colorWrite?**: `boolean`

Defined in: [src/material/abstract-mesh-material.ts:49](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L49)

***

### depthCompare?

> `optional` **depthCompare?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<[`DEPTH_COMPARE_MODE`](../../../constant/enumerations/DEPTH_COMPARE_MODE.md)\>

Defined in: [src/material/abstract-mesh-material.ts:57](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L57)

***

### depthWriteEnabled?

> `optional` **depthWriteEnabled?**: [`Nullable`](../../../util/nullable/type-aliases/Nullable.md)\<`boolean`\>

Defined in: [src/material/abstract-mesh-material.ts:56](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L56)

***

### renderOrder?

> `optional` **renderOrder?**: `number`

Defined in: [src/material/abstract-mesh-material.ts:61](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L61)

绘制顺序（= 最终 sortOrder 的一部分）

***

### side?

> `optional` **side?**: [`MESH_MATERIAL_SIDE`](../../../constant/enumerations/MESH_MATERIAL_SIDE.md)

Defined in: [src/material/abstract-mesh-material.ts:48](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L48)

***

### stencilMode?

> `optional` **stencilMode?**: [`STENCIL_PASS_MODE`](../../../constant/enumerations/STENCIL_PASS_MODE.md)

Defined in: [src/material/abstract-mesh-material.ts:58](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L58)

***

### stencilReference?

> `optional` **stencilReference?**: `number`

Defined in: [src/material/abstract-mesh-material.ts:59](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L59)

***

### vertexColorAlpha?

> `optional` **vertexColorAlpha?**: `boolean`

Defined in: [src/material/abstract-mesh-material.ts:55](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L55)

是否把顶点色 alpha 乘进最终 alpha（默认继承模板材质）

***

### vertexColors?

> `optional` **vertexColors?**: `boolean`

Defined in: [src/material/abstract-mesh-material.ts:53](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/material/abstract-mesh-material.ts#L53)

是否启用顶点色（默认继承模板材质）
