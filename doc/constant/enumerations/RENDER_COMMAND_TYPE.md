[**luli.js API文档**](../../README.md)

***

[luli.js API文档](../../modules.md) / [constant](../README.md) / RENDER\_COMMAND\_TYPE

# Enumeration: RENDER\_COMMAND\_TYPE

Defined in: [src/constant.ts:464](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L464)

渲染命令类型（命令队列中的操作码）。

## Enumeration Members

### BEGIN\_RENDER\_PASS

> **BEGIN\_RENDER\_PASS**: `1`

Defined in: [src/constant.ts:465](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L465)

***

### BIND\_GROUP

> **BIND\_GROUP**: `9`

Defined in: [src/constant.ts:473](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L473)

***

### BIND\_PIPELINE

> **BIND\_PIPELINE**: `8`

Defined in: [src/constant.ts:472](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L472)

***

### BUFFER\_COPY

> **BUFFER\_COPY**: `16`

Defined in: [src/constant.ts:482](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L482)

缓冲拷贝（回读暂存等；与 compute 一同先于渲染编码）

***

### CLEAR\_DEPTH

> **CLEAR\_DEPTH**: `3`

Defined in: [src/constant.ts:467](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L467)

***

### COMPUTE\_DISPATCH

> **COMPUTE\_DISPATCH**: `15`

Defined in: [src/constant.ts:480](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L480)

GPU 计算分发（在所有 RenderPass 之前提交）

***

### COPY\_SCREEN

> **COPY\_SCREEN**: `7`

Defined in: [src/constant.ts:471](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L471)

***

### DRAW

> **DRAW**: `4`

Defined in: [src/constant.ts:468](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L468)

***

### DRAW\_INDEXED

> **DRAW\_INDEXED**: `5`

Defined in: [src/constant.ts:469](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L469)

***

### DRAW\_INDEXED\_RAW

> **DRAW\_INDEXED\_RAW**: `13`

Defined in: [src/constant.ts:477](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L477)

***

### DRAW\_RAW

> **DRAW\_RAW**: `12`

Defined in: [src/constant.ts:476](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L476)

***

### END\_RENDER\_PASS

> **END\_RENDER\_PASS**: `2`

Defined in: [src/constant.ts:466](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L466)

***

### FULLSCREEN\_DRAW

> **FULLSCREEN\_DRAW**: `17`

Defined in: [src/constant.ts:489](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L489)

在当前 RenderPass **内部**画一个全屏三角形。

与 `POST_BLIT` 的区别：不 begin/end RenderPass，只 setPipeline/bindGroup/draw(3)，
因此可以安全地插在「ClearPass 开 pass」与「GeometryPass 加 draw」之间（天空盒）。

***

### POST\_BLIT

> **POST\_BLIT**: `6`

Defined in: [src/constant.ts:470](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L470)

***

### SET\_INDEX\_BUFFER

> **SET\_INDEX\_BUFFER**: `11`

Defined in: [src/constant.ts:475](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L475)

***

### SET\_VERTEX\_BUFFER

> **SET\_VERTEX\_BUFFER**: `10`

Defined in: [src/constant.ts:474](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L474)

***

### SHADOW\_DRAW

> **SHADOW\_DRAW**: `14`

Defined in: [src/constant.ts:478](https://github.com/mrjordia/luli.js/blob/2775e3e14980111032421fbead3f623bc8785713/src/constant.ts#L478)
