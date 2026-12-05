// 单采样深度 → `r32float`（ADR-0002 §28 / S4）
//
// 与 `post/depth-resolve`（多采样）配对：两条路径都把场景深度归一化成
// **浮点单通道纹理**，于是 SSAO / blur / apply 只需一种着色器变体
// （`texture_2d<f32>` + `unfilterable-float`），不必区分「depth 纹理 / 浮点纹理」。
//
// 绑定：0 depth(单采样) / 1 sampler(占位) / 2 frame
@group(#{bindGroupDefault}) @binding(#{srcTextureBinding}) var depthTexture: texture_depth_2d;
@group(#{bindGroupDefault}) @binding(#{samplerBinding}) var depthSampler: sampler;
#include "post/frame-params"
#include "post/vertex"

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / frame.resolution.xy;
    let d = textureSampleLevel(depthTexture, depthSampler, uv, 0);
    return vec4f(d, 0.0, 0.0, 1.0);
}
