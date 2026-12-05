/**
 * todo list:
 *      CSM平滑过渡
 *      全局的irradianceCube和environmentCube
 *      descriptor增加label
 *      静态类改为单例
 *      编写基础文档或使用示例。
 *
 *      GPU morph
 *      动画压缩/量化
 *      动态骨骼上限
 *      多角色采样缓存
 *      全局事件总线、retarget 
 *      clip-aware 阴影、视口级全局裁剪平面、Points/粒子裁剪、per-group 屏障策略、stencil CSG。
 *      材质增加displacement纹理
 *      Bloom 多级 Mip / 升采样链
 *      自动曝光
 *      Color Grading / LUT
 *      RenderPass GPU 计时
 *      共享 Canvas HDR 目标
 *      sRGB-aware Mip 的进一步优化
 * 
 *      POST_SCOPE.GROUP,组级后处理链（共享场景 + 组级后处理），字段与判定已就位
 *      部分共享,颜色独立 + 深度共享 / 反之（Camera Stack 基础）
 *      深度分层/局部清理,依赖纹理数组或深度拷贝
 *      每帧带宽统计,需要 GPU timestamp 或显存读写计数
 *      多 Canvas 组,每个 Canvas 一个 CanvasGroup（契约已允许）
 *      显式输出 Pass 策略,addPass 同优先级替换目前静默，可加日志/拒绝策略
 */

export * from './constant';
export * from './color';
export * from './math';
export * from './texture';

export * from './core';

export * from './camera';
export * from './animation';
export * from './geometry';
export * from './light';
export * from './material';
export * from './graphic';
export * from './effect';
export * from './particle';
export * from './shader';
export * from './gpgpu';
export * from './environment';

export * from './asset';
export * from './audio';

export * from './util';
export * from './default-value';