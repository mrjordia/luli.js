[**luli.js API文档**](../../README.md)

***

[luli.js API文档](../../modules.md) / [constant](../README.md) / UNIFORM\_BUFFER\_SIZE

# Variable: UNIFORM\_BUFFER\_SIZE

> `const` **UNIFORM\_BUFFER\_SIZE**: `512` = `512`

Defined in: [src/constant.ts:443](https://github.com/mrjordia/luli.js/blob/f27663a041b2c986c9f937be0acf2f9cf4f95a22/src/constant.ts#L443)

材质 UBO 分配字节数。

512B 布局（与 `material/clip-plane.ts` 中的常量必须严格一致）：
  0..15     albedo + opacity
  16..31    PBR 参数（metallic / roughness / reflection；basic、lambert 用 pad 占位）
  32..47    clipParams（世界平面数 / 本地平面数 / clipIntersection 标志 / epsilon）
  48..175   worldClipPlanes[8]（世界空间裁剪平面，xyz 法线 + w 常数项）
  176..303  localClipPlanes[8]（对象/实例批本地空间裁剪平面）
  304..511  预留区（新字段必须从 304 起追加并登记，避免偏移漂移）
