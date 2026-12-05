// 材质裁剪平面判定（fragment 阶段 discard 用）。
//
// 语义：dot(normal, position) + d >= 0 保留；< 0 丢弃。
// 本文件依赖外部**先** include 材质 UBO（common/binding/basic-ubo 或 standard-ubo）：
// 两者在同一个 binding 上都声明为 `ubo`，因此这里不能自行 include，否则会重复声明。
//
// clipParams：x = 世界平面数，y = 本地平面数，z = 交集标志（0 并集 / 1 交集），w = epsilon。

const CLIP_PLANE_LIMIT_WORLD: i32 = #{maxWorldClipPlaneCount};
const CLIP_PLANE_LIMIT_LOCAL: i32 = #{maxLocalClipPlaneCount};

#ifdef USE_CLIP_PLANES_WORLD
/**
 * 世界空间裁剪判定（positionWorld 已包含实例矩阵与蒙皮结果）。
 * 并集/交集切换由 uniform `clipParams.z` 驱动，不产生额外管线变体。
 */
fn clippedByWorldPlanes(positionWorld: vec3f) -> bool {
  let count = i32(ubo.clipParams.x);
  if (count <= 0) {
    return false;
  }

  let epsilon = ubo.clipParams.w;
  var outside = 0;
  for (var i = 0; i < CLIP_PLANE_LIMIT_WORLD; i++) {
    if (i >= count) {
      break;
    }
    let plane = ubo.worldClipPlanes[i];
    if (dot(plane.xyz, positionWorld) + plane.w + epsilon < 0.0) {
      outside++;
    }
  }

  // z > 0.5：交集（全部平面外才丢弃）；否则并集（任一平面外即丢弃）
  let isIntersection = ubo.clipParams.z > 0.5;
  return select(outside > 0, outside >= count, isIntersection);
}
#endif

#ifdef USE_CLIP_PLANES_LOCAL
/**
 * 对象本地空间裁剪判定。
 * positionObject 语义：普通网格=模型空间；蒙皮=骨架空间（蒙皮后、世界矩阵前）；
 * 实例批=批内本地空间（已乘实例矩阵、未乘实体世界矩阵）。
 */
fn clippedByLocalPlanes(positionObject: vec3f) -> bool {
  let count = i32(ubo.clipParams.y);
  if (count <= 0) {
    return false;
  }

  let epsilon = ubo.clipParams.w;
  var outside = 0;
  for (var i = 0; i < CLIP_PLANE_LIMIT_LOCAL; i++) {
    if (i >= count) {
      break;
    }
    let plane = ubo.localClipPlanes[i];
    if (dot(plane.xyz, positionObject) + plane.w + epsilon < 0.0) {
      outside++;
    }
  }

  let isIntersection = ubo.clipParams.z > 0.5;
  return select(outside > 0, outside >= count, isIntersection);
}
#endif
