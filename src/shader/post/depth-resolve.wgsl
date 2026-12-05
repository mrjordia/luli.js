// MSAA 深度解析（ADR-0002 §28 / S4）
//
// 输入：`texture_depth_multisampled_2d`（geometry pass 的多采样深度）
// 输出：`r32float`（单通道、可被 `texture_depth_2d` 之外的普通纹理采样）
//
// 为什么需要：
//   SSAO 需要「可采样、单采样」的深度；HDR 主路径默认 4× MSAA，
//   多采样深度只能用 `textureLoad(coord, sampleIndex)`，既不能按普通纹理采样，
//   也不能直接喂给 `texture_depth_2d` 的绑定。
//
// 采样策略：取**最近**（最小深度）的样本。
//   取平均会把前景/背景混合成「不存在的表面」，导致 AO 在轮廓处渗色；
//   取最近样本偏保守（AO 只会略微变强），视觉上更安全。
//
// 参数（`post/frame-params`）：
//   p0.x = sampleCount（1..8）
//
// 绑定：0 depth(multisampled) / 1 sampler(占位) / 2 frame
@group(#{bindGroupDefault}) @binding(#{srcTextureBinding}) var depthTexture: texture_depth_multisampled_2d;
@group(#{bindGroupDefault}) @binding(#{samplerBinding}) var depthSampler: sampler;
#include "post/frame-params"
#include "post/vertex"

// 采样数上限：循环边界需要编译期常量，实际数量来自 uniform
const MAX_SAMPLES: i32 = 8;

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let coord = vec2i(pos.xy);
    let count = clamp(i32(frame.p0.x), 1, MAX_SAMPLES);

    var nearest = 1.0;
    for (var i = 0; i < MAX_SAMPLES; i = i + 1) {
        if (i >= count) {
            break;
        }
        nearest = min(nearest, textureLoad(depthTexture, coord, i));
    }

    return vec4f(nearest, 0.0, 0.0, 1.0);
}
