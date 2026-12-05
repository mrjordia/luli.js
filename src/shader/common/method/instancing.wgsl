// 实例化通用数学：实例矩阵重建与法线矩阵。
// 注意：顶点属性声明（@location）必须直接写在各自的 vertexMain 参数列表里，
// 本文件只提供函数，供 #ifdef USE_INSTANCING 分支调用。

// 由 4 个实例矩阵列构造 model 矩阵（列主序）
fn instanceMatrixFromColumns(c0: vec4f, c1: vec4f, c2: vec4f, c3: vec4f) -> mat4x4f {
  return mat4x4f(c0, c1, c2, c3);
}

// 实例法线矩阵：3x3 逆置转置（余子式），以 mat4x4f 返回以便与 transform.normal 相乘。
// 非均匀缩放与镜像（负行列式）均正确处理；退化矩阵回退单位矩阵，避免产生 NaN。
fn instanceNormalMatrix(m: mat4x4f) -> mat4x4f {
  let c0 = m[0].xyz;
  let c1 = m[1].xyz;
  let c2 = m[2].xyz;

  let r0 = cross(c1, c2);
  let r1 = cross(c2, c0);
  let r2 = cross(c0, c1);
  let det = dot(c0, r0);

  // 归一化会消去 |det|，这里只需保留符号；退化时返回单位矩阵
  let signDet = select(1.0, sign(det), abs(det) > 1e-8);
  return mat4x4f(
    vec4f(r0 * signDet, 0.0),
    vec4f(r1 * signDet, 0.0),
    vec4f(r2 * signDet, 0.0),
    vec4f(0.0, 0.0, 0.0, 1.0)
  );
}
