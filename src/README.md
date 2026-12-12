# luli.js（WebGPU 渲染库）

`luli.js` 是一个基于 **原生 WebGPU** 的实时渲染引擎，采用
**ECS（Entity / Component / System）** 架构，覆盖几何、PBR 材质、光照与阴影、动画、
粒子、GPGPU、后处理与资产管理，并内置 HDR 颜色管理与帧图（Frame Graph）调度。

> 运行环境需支持 WebGPU（`navigator.gpu`）。
> 本引擎尚处于早期阶段，请谨慎用于正式项目。

## 特性概览

- **ECS 架构**：`Scene` → `Entity` → `Component`，系统（System）按优先级驱动更新与渲染。
- **渲染管线**：多视口（Viewport）、HDR 场景目标、MSAA、深度/模板、多视口共享场景目标。
- **颜色管理**：sRGB / 线性空间、HDR（`rgba16float`）、色调映射、`OutputPass` 统一输出。
- **PBR 材质**：metalness-roughness、法线 / AO / 金属粗糙度 / lightmap，支持 IBL。
- **IBL 环境**：等距柱状 HDR → cube、PMREM 预过滤、SH9 漫反射、BRDF LUT。
- **光照与阴影**：环境光 / 平行光 / 点光 / 聚光；级联阴影（CSM）与点光 cube 阴影。
- **几何体**：基础体（Box/Sphere/Plane/Cylinder/Cone/Torus/Capsule/Circle）、线、点、
  glTF 网格、蒙皮网格、实例化、LOD。
- **动画**：骨骼/蒙皮、动画通道、混合树、状态图、过渡（cross-fade）、IK、morph。
- **粒子**：billboard（CPU）、网格粒子（实例化）、GPU 粒子（compute 固定池）。
- **GPGPU**：compute 分发、ping-pong 双缓冲、间接 dispatch、回读与计时。
- **后处理 / 帧图**：Frame Graph 编译（裁剪 / 排序 / 别名 / 生命周期），Bloom、SSAO、
  FXAA、颜色分级等可组合效果链。
- **资产系统**：`AssetStore`（引用计数 / 空闲回收 / 重试 / 取消）、`AssetScope`、
  各类 Loader（glTF / HDR / 图片 / 视频 / 音频 / JSON / 文本 / 二进制）。
- **其他**：雾、裁剪平面 / 封口、空间索引（八叉树）、射线检测（`core/raycast`）、统计（`Stats`）、音频播放。
- **扩展点**：生命周期钩子（`Viewport.addHook` / `Engine.addHook`）；`UPDATE` 相位与系统同轴合并派发，
  另提供帧首 / 帧尾与绘制录制前后等相位。

## 目录结构

| 目录 / 文件 | 说明 |
|---|---|
| `index.ts` | 库入口，聚合导出全部模块 |
| `constant.ts` | 全局常量与枚举（格式、Pass、绑定索引、统计键等） |
| `default-value.ts` | 默认兜底资源（采样器 / 空 UBO / 占位纹理） |
| `core/` | 引擎核心：`Engine`、`Scene`、`Entity`、`Component`、`Viewport`、`Renderer`、系统、Pass、资源、帧图、空间索引、射线查询、生命周期钩子 |
| `math/` | 数学库：向量 / 矩阵 / 四元数 / 包围体 / 射线与相交测试 / 代数运算 |
| `color/` | 颜色空间、颜色管理、色调映射、输出 UBO |
| `camera/` | 相机组件（透视 / 正交）与视锥 |
| `light/` | 灯光组件（环境 / 平行 / 点 / 聚光） |
| `geometry/` | 几何体（基础体 / 线 / 点 / 实例 / 蒙皮 / glTF 网格）与顶点输入 |
| `material/` | 材质（基础 / 兰伯特 / 标准 PBR / 点 / 线）与裁剪平面 |
| `graphic/` | 图形组件（网格 / 点 / 线 / 实例 / LOD / 裁剪封口） |
| `texture/` | 纹理（图片 / 画布 / 视频 / HDR / cube / 纯色）与纹理管理 |
| `animation/` | 动画（骨架、剪辑、通道、混合树、状态图、IK、morph、姿态） |
| `particle/` | 粒子（billboard / 网格 / GPU）与发射器 |
| `gpgpu/` | GPGPU（缓冲 / 管线 / 绑定 / 回读 / ping-pong / 计时 / 间接 dispatch） |
| `shader/` | WGSL 着色器库、公共资源、预处理与编译缓存 |
| `effect/` | 后处理效果（Bloom、SSAO 等）与 PostPass 资源 |
| `environment/` | IBL 环境（PMREM、SH9、BRDF LUT、旋转、雾色） |
| `asset/` | 资产系统（AssetStore / Loader / Scope / glTF / HDR 解码） |
| `audio/` | 音频系统与播放句柄 |
| `util/` | 工具（UUID、统计、可空类型、可销毁资源、帧去重） |

## 架构概览

```
Engine ── 管理 GPU 设备 / 适配器与多视口
  └─ Viewport ── 「场景 + 相机 + 渲染区域」的渲染单元
       ├─ Scene ── 实体树 + 全局配置（雾 / 环境 / 天空盒）
       │    └─ Entity ── TransformComponent + 若干 Component
       ├─ Systems（Transform / Camera / Light / Animation / Attachment / Particle / Gpgpu / Render…）
       └─ Passes（Clear → Gpgpu → ParticleCompute → Shadow → Skybox → Geometry → PostProcess → Output）
            └─ Frame Graph（声明 → 编译：裁剪 / 排序 / 别名 / 生命周期 → 执行）
```

- **数据与渲染分离**：组件保存状态，系统每帧读取并生成绘制，Pass 依据优先级录制命令。
- **声明式帧图**：后处理链以「资源 + Pass 声明」构建，自动裁剪不可达节点、复用瞬态纹理。
- **颜色流水线自洽**：材质解码 → 线性光照 → 可选 tone map → 输出编码由 `OutputPass` 统一完成。

## 快速开始

```ts
import {
  Engine, Scene, Entity,
  PerspectiveCameraComponent,
  BoxGeometry, MeshBasicMaterial, MeshComponent,
  Color3,
} from 'luli.js';

const canvas = document.querySelector('canvas')!;

// 1) 创建引擎（WebGPU）
const engine = await Engine.Create({ renderer: { canvas } });

// 2) 场景与相机
const scene = new Scene();
const cameraEntity = new Entity('main-camera');
cameraEntity.addComponent(new PerspectiveCameraComponent({ fovInRadian: Math.PI / 3 }));
cameraEntity.transformComponent.position.set(0, 1, 4);
scene.add(cameraEntity);

// 3) 一个立方体实体（几何 + 材质 + 网格组件）
const box = new Entity('box');
box.addComponent(new MeshComponent(
  new BoxGeometry({ width: 1, height: 1, depth: 1 }),
  new MeshBasicMaterial({ albedoColor: new Color3(0.3, 0.7, 1.0) }),
));
scene.add(box);

// 4) 添加视口并开始渲染循环
engine.addViewport({
  x: 0, y: 0,
  width: canvas.clientWidth,
  height: canvas.clientHeight,
  scene,
  camera: cameraEntity,
});
engine.start();
```

> 渲染循环由引擎通过 `requestAnimationFrame` 驱动；`engine.stop()` 暂停，`engine.destroy()`
> 释放全部 GPU 资源。设备丢失会自动重建并恢复视口。

## 核心概念

- **Engine**：单例入口，负责 `GPUAdapter/GPUDevice`、颜色管理解析、视口管理与每帧驱动。
- **Scene / Entity / Component**：`Entity` 自带 `TransformComponent`，可挂载任意组件；组件按
  `COMPONENT_TYPE` 检索，系统按优先级更新。
- **Viewport**：一个「场景 + 相机 + 渲染区域」，拥有独立系统集合与 Pass 列表，可离屏渲染、后处理、
  射线拾取（门面转发到 `scene.raycaster`），并支持多视口共享 HDR 场景目标。
- **生命周期钩子**：`Viewport.addHook` / `Engine.addHook` 注册钩子，按相位（`frame-begin`、`before-update`、
  `update`、`after-update`、`before-render`、`after-record`、`after-submit`、`frame-end`）插入每帧逻辑；
  `update` 相位与系统同轴合并，可用 `HOOK_ORDER` 锚点落在指定系统之间；
  支持 `dedupe` 跨视口去重、`hookStats` 运行统计与连续失败自动禁用；只提供插入点，不替换系统或 Pass。
- **材质 / 几何**：材质声明管线状态与贴图；几何提供顶点/索引与包围体；`MeshComponent` 组合两者。
- **资产**：通过 `AssetStore` 加载与缓存（引用计数 / 空闲回收 / 重试 / 取消），glTF/HDR/图片/视频/
  音频等由对应 Loader 处理。
- **动画**：`AnimationComponent` 播放 / 混合 / 过渡，驱动 `TransformComponent` 与骨骼；`AnimationScheduler`
  统一时间缩放、暂停与按场景去重。
- **粒子与 GPGPU**：粒子模拟产出实例数据；GPGPU 以 compute 驱动通用并行计算并可回读结果。
- **颜色管理与后处理**：材质按颜色空间解码，`OutputPass` 统一 tone map / 编码；后处理链由帧图构建。

## 射线检测

射线体系分三层，互不越界：

| 层 | 职责 |
|---|---|
| `math/ray-intersect` | **纯形状判定**：`raySphereAt` / `rayAabbRange` / `rayTriangleAt` / `raySegmentAt` / `rayPointAt` / `rayPlaneAt`，未命中统一返回 `-1`，命中返回射线参数 `t` |
| `core/raycast` | `Raycaster`：粗相位 → 候选过滤 → 实例枚举 → 按注册表派发窄相位 → 最近命中 |
| `Viewport` | 门面：NDC / 像素 → 世界射线（由相机负责），再转发给 `scene.raycaster` |

```ts
// 门面：NDC 或画布像素两种输入
const hit = viewport.pick(ndcX, ndcY);                          // 最近命中
const hits = viewport.pickAll(ndcX, ndcY, { maxResults: 4 });   // 全部命中（距离升序）
const byPixel = viewport.pickAtPixel(clientX - rect.left, clientY - rect.top);

// 场景级服务（与 createSpatialIndex 对称，均为懒创建）
const raycaster = scene.createRaycaster({ precise: true });
raycaster.pick(myRay);
```

**判定方式按 `material.topology` 自动分派**（与真实渲染管线同一字段）：

| 拓扑 | 判定 | 命中半径 |
|---|---|---|
| `TRIANGLE_LIST` / `TRIANGLE_STRIP` | 三角求交（Möller–Trumbore，双面） | — |
| `LINE_LIST` / `LINE_STRIP` | 线段最近距离求交 | 按屏幕像素换算（1px 线宽所见即所得） |
| `POINT_LIST` | 点（球判据）求交 | 按屏幕像素换算 |
| （几何覆盖）`PointsGeometry` | billboard 点：实例位置 + 着色器同一尺寸公式 | 由 `pointSize × instanceSize` 推出 |

- **命中记录 `RayHit`**：`entity` / `component` / `distance` / `point` / `normal` / `instanceIndex` /
  `primitiveIndex` / `approximate` / `data`。`approximate = true` 表示包围体兜底、蒙皮 bind-pose、
  morph 或 GPU 粒子聚合等**近似**结果——可信度对调用方显式可见。
- **可拾取开关**：`GraphicComponent.pickable`（默认 `true`）与 `Entity.pickable`（按祖先链级联）。
  与可见性正交，用于"看得见但点不到"（gizmo / 辅助线 / 背景板）；粒子组件默认关闭。
- **空间索引**：`scene.spatialIndex` 存在时自动用作粗相位。索引只影响耗时——结果与线性遍历
  完全一致（`raycast` 输出按包围盒**入射距离**升序，`Raycaster` 据此提前终止）。
- **性能**：三角网格在**模型空间**判定（每组件 1 次矩阵求逆，而非逐顶点 3 次变换），
  且模型射线的方向不归一化，`t` 与世界距离一致。

### 自定义相交器

扩展新图元**不需要修改 `Raycaster`**，注册一个相交器即可：

```ts
// ① 按几何类型（对所有该类型的几何生效）
scene.raycaster.intersectors.registerByGeometry(SphereGeometry, () => new SphereProxyIntersector());

// ② 按图元拓扑（覆盖内置的某类拓扑）
scene.raycaster.intersectors.registerByTopology(TOPOLOGY.LINE_LIST, () => new MyLineIntersector());

// ③ 组件级钩子（最高优先级；结构类型探测，无需继承）
class MyComponent extends GraphicComponent {
    getIntersector() { return new MyIntersector(); }
}
```

相交器只需实现 `intersect(ctx, out): number`：读 `ctx.ray`（模型空间）/ `ctx.worldRay`（世界空间）/
`ctx.geometry` / `ctx.material` / `ctx.instanceIndex`，把命中写入 `out` 并返回 `t`。

### 迁移说明（相对旧拾取 API）

旧实现把射线检测耦合在 `Viewport` 内，本次重构后旧 API **不再保留**：

| 旧 | 新 |
|---|---|
| `Viewport.pick(ndcX, ndcY, PickOptions)` → `PickResult` | `Viewport.pick(ndcX, ndcY, RaycastOptions)` → `RayHit` |
| — | `Viewport.pickAll(...)`（全部命中，升序）、`Viewport.pickAtPixel(x, y)` |
| `Viewport.createRay(...)` | `AbstractCameraComponent.createRay(ndcX, ndcY, out: Ray)` |
| `RENDER_STATS_TYPE.PICK_RAYS` / `PICK_TRIANGLE_TESTS` | `RAYCAST_RAYS` / `RAYCAST_CANDIDATES` / `RAYCAST_PRIMITIVE_TESTS` / `RAYCAST_HITS` |

行为变化（均为修正）：

- **线 / 点不再被当成三角形**：旧 `precise` 会把非三角几何按"每 3 顶点一个三角形"求交；
- **billboard 点命中真实实例位置**：旧实现读的是几何体固定的 quad 顶点（即实体原点附近）；
- **粒子组件默认 `pickable = false`**：与旧类型白名单的实际效果一致（可用配置开启）；
- **默认参与集合扩大**：不再有 `DEFAULT_PICK_TYPES` 白名单，所有 `GraphicComponent` 只要
  `pickable` 为真就参与查询（线 / 点因此**开始**可被拾取）；
- **`rayAabbRange` 返回入射距离**：起点在包围盒内时返回 `ray.tMin`（旧实现返回出射距离），
  使其成为可靠的距离下界，供索引粗相位提前终止；
- **`precise: false` 的命中带 `approximate = true`**：包围球结果不再与精确结果混淆。

## 扩展点：生命周期钩子

钩子用于在不修改引擎内核的前提下插入每帧逻辑，按相位派发；只提供插入点，不能替换系统或 Pass。

| 相位 | 作用域 | 时机 | 典型用途 |
|---|---|---|---|
| `frame-begin` | 引擎 | 每帧开始（`Renderer.beginFrame` 之后） | 帧级输入采样、计时 |
| `before-update` | 视口 | 场景目标同步后、系统更新前 | 预计算输入 |
| `update` | 视口 | 与系统同轴合并派发 | 物理步进、程序化姿态 |
| `after-update` | 视口 | 系统 / 灯光选择 / 空间索引之后 | 基于本帧结果的逻辑 |
| `before-render` | 视口 | 所有 Pass 准备完成、录制前 | 调试绘制、追加命令 |
| `after-record` | 视口 | 录制完成、排序提交前 | 命令后处理 |
| `after-submit` | 视口 | 命令缓冲提交后 | 回读调度 |
| `frame-end` | 引擎 | 每帧结束（纹理池回收后） | 帧统计汇总 |

```ts
import { HOOK_ORDER, HOOK_PHASE } from 'luli.js';

// 物理步进：落在 Transform 与 Attachment 之间；共享场景多视口时每帧只执行一次
const physics = viewport.addHook({
  phase: HOOK_PHASE.UPDATE,
  order: HOOK_ORDER.AFTER_TRANSFORM,
  name: 'physics',
  dedupe: 'scene',
  update: ctx => stepPhysics(ctx.delta),
});

// 调试绘制：录制前追加命令
viewport.addHook({
  phase: HOOK_PHASE.BEFORE_RENDER,
  name: 'debug-draw',
  update: ctx => drawDebugLines(ctx.queue!),
});

physics.enabled = false; // 运行时暂停
physics.dispose();       // 注销
```

- **去重**：`dedupe: 'scene'` 以「引擎 + 场景 + `name`」为单位每帧执行一次，跨视口生效；`'hook'` 按注册项去重。
- **统计**：`viewport.hookStats` / `engine.frameHookStats` 返回执行、抛错、跳过与耗时明细
  （耗时需开启 `Stats` 或设置 `slowThresholdMs`）。
- **失败策略**：回调抛错只记录日志；连续失败 `maxConsecutiveErrors`（默认 3）次后自动禁用，
  通过句柄重新启用会清零计数。
- **设备恢复**：钩子定义随视口配置导出并在重建时自动重放；回调应从 `HookContext` 取实例引用，
  不要捕获注册时的引擎 / 视口对象。

## 文档分类（TypeDoc `@group`）

源码注释按 `@group` 归类，便于文档站导航：
`引擎`、`场景实体`、`渲染管`、`资源`、`系统`、`空间`、`相机`、`灯光`、`材质`、`纹理`、
`几何`、`动画`、`资产`、`着色器`、`GPGPU`、`粒子`、`效果`、`环境`、`图形`、`颜色`、`音频`、
`帧图`、`数学`、`工具`、`常量`、`扩展点`。

## 说明

- 本库为框架内部渲染实现，通过根 `index.ts` 聚合导出；请优先使用高层入口（`Engine` / `Scene` /
  组件 / 材质 / 几何 / `AssetStore`），避免直接依赖底层私有模块。
- WGSL 着色器源码位于 `shader/**`，不参与 TypeDoc 文档生成。
