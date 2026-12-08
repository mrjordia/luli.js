**luli.js API文档**

***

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
- **其他**：雾、裁剪平面 / 封口、空间索引（八叉树）、统计（`Stats`）、音频播放。

## 目录结构

| 目录 / 文件 | 说明 |
|---|---|
| `index.ts` | 库入口，聚合导出全部模块 |
| `constant.ts` | 全局常量与枚举（格式、Pass、绑定索引、统计键等） |
| `default-value.ts` | 默认兜底资源（采样器 / 空 UBO / 占位纹理） |
| `core/` | 引擎核心：`Engine`、`Scene`、`Entity`、`Component`、`Viewport`、`Renderer`、系统、Pass、资源、帧图、空间索引 |
| `math/` | 数学库：向量 / 矩阵 / 四元数 / 包围体 / 射线 / 代数运算 |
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
| `util/` | 工具（UUID、统计、可空类型、可销毁资源） |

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
  拾取，并支持多视口共享 HDR 场景目标。
- **材质 / 几何**：材质声明管线状态与贴图；几何提供顶点/索引与包围体；`MeshComponent` 组合两者。
- **资产**：通过 `AssetStore` 加载与缓存（引用计数 / 空闲回收 / 重试 / 取消），glTF/HDR/图片/视频/
  音频等由对应 Loader 处理。
- **动画**：`AnimationComponent` 播放 / 混合 / 过渡，驱动 `TransformComponent` 与骨骼；`AnimationScheduler`
  统一时间缩放、暂停与按场景去重。
- **粒子与 GPGPU**：粒子模拟产出实例数据；GPGPU 以 compute 驱动通用并行计算并可回读结果。
- **颜色管理与后处理**：材质按颜色空间解码，`OutputPass` 统一 tone map / 编码；后处理链由帧图构建。

## 文档分类（TypeDoc `@group`）

源码注释按 `@group` 归类，便于文档站导航：
`引擎`、`场景实体`、`渲染管`、`资源`、`系统`、`空间`、`相机`、`灯光`、`材质`、`纹理`、
`几何`、`动画`、`资产`、`着色器`、`GPGPU`、`粒子`、`效果`、`环境`、`图形`、`颜色`、`音频`、
`帧图`、`数学`、`工具`、`常量`。

## 说明

- 本库为框架内部渲染实现，通过根 `index.ts` 聚合导出；请优先使用高层入口（`Engine` / `Scene` /
  组件 / 材质 / 几何 / `AssetStore`），避免直接依赖底层私有模块。
- WGSL 着色器源码位于 `shader/**`，不参与 TypeDoc 文档生成。

## API文档
[luli.js API文档](_media/modules.md)
