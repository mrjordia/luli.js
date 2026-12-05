/**
 * 计算 4 骨骼线性混合蒙皮矩阵。
 * joints 为 uint8x4 / uint16x4 顶点属性读取出的 vec4<u32>，
 * weights 为 float32x4 顶点属性。
 */
fn getSkinMatrix(joints: vec4<u32>, weights: vec4f) -> mat4x4f {
  var skinMatrix = skeleton.bones[joints.x] * weights.x;
  skinMatrix += skeleton.bones[joints.y] * weights.y;
  skinMatrix += skeleton.bones[joints.z] * weights.z;
  skinMatrix += skeleton.bones[joints.w] * weights.w;
  return skinMatrix;
}
