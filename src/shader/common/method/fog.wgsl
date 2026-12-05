// 雾效计算（视图空间 Z 度量）。
// 注意：worldPos 必须是世界坐标（已包含实例矩阵 / 蒙皮结果）。
#include "common/binding/camera"
#include "common/binding/fog"

/**
 * 按视图空间 Z 计算雾因子并与雾色混合。
 *
 * - 线性（type = 0）： clamp((z - near) / (far - near), 0, 1)
 * - FogExp2（type = 1）：1 - exp(-(density·z)²)
 * - 经典指数（type = 2）：1 - exp(-density·z)
 *
 * 未启用雾时直接返回原色（uniform 分支，不产生管线变体）。
 */
fn applyFog(color: vec3f, worldPos: vec3f) -> vec3f {
  if (fog.colorAndEnabled.a <= 0.0) {
    return color;
  }

  // 视图空间 Z：相机前方为正（视图矩阵 -Z 朝前）
  let viewZ = -(camera.view * vec4f(worldPos, 1.0)).z;
  let dist = max(viewZ, 0.0);

  let fogType = u32(fog.params.w + 0.5);
  var factor: f32;
  if (fogType == 0u) {
    factor = clamp((dist - fog.params.x) / max(fog.params.y - fog.params.x, 1e-4), 0.0, 1.0);
  } else if (fogType == 2u) {
    factor = 1.0 - exp(-fog.params.z * dist);
  } else {
    let d = fog.params.z * dist;
    factor = 1.0 - exp(-d * d);
  }

  return mix(color, fog.colorAndEnabled.rgb, clamp(factor, 0.0, 1.0));
}
