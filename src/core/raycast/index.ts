/**
 * 射线检测（`core/raycast`）。
 *
 * @remarks
 * 分层约定（与 `Frustum` 的既有做法一致）：
 *  - **纯形状判定**放在 `math/ray-intersect`（未命中返回 `-1`，命中返回 `t`），本模块不含几何数学；
 *  - **实体遍历与派发**集中在本模块：`Raycaster` 负责粗相位 → 候选过滤 → 实例枚举 →
 *    按注册表解析相交器 → 取最近命中，具体图元判定交给 `intersectors/` 下的策略对象；
 *  - **门面**留在外部：`Viewport.pick / pickAll / pickAtPixel` 与 `Scene.createRaycaster`；
 *    本模块对 `Scene` 只做 `import type`，因此可脱离 `Renderer` / `Viewport` 运行（便于单测）。
 *
 * 扩展点：`IntersectorRegistry`（按组件类型 / 几何类型 / 图元拓扑三层注册）或组件 / 几何上的
 * `getIntersector()` 钩子——新增图元无需修改 `Raycaster`。
 * @group 空间
 */
export * from './broad-phase';
export * from './intersector-registry';
export * from './intersectors/bounds-intersector';
export * from './intersectors/line-intersectors';
export * from './intersectors/point-intersectors';
export * from './intersectors/triangle-intersectors';
export * from './ray-hit';
export * from './ray-intersector';
export * from './raycast-options';
export * from './raycaster';
