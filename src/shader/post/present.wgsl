#include "post/vertex"
#include "common/method/color"
#include "common/method/tonemap-core"

@group(0) @binding(0) var srcTexture: texture_2d<f32>;
@group(0) @binding(1) var srcSampler: sampler;
@group(0) @binding(2) var<uniform> resolution: vec2f;

struct PresentParams {
    exposureScale: f32,
    toneMapping: f32,
    flags: f32,
    pad: f32,
    // x/y = 目标视口像素偏移，z/w = 视口像素尺寸
    viewportRect: vec4f,
}
@group(0) @binding(3) var<uniform> params: PresentParams;

fn ditherNoise(p: vec2f) -> f32 {
    let n = fract(sin(dot(p, vec2f(12.9898, 78.233))) * 43758.5453);
    return (n - 0.5) / 255.0;
}

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = (pos.xy - params.viewportRect.xy) / params.viewportRect.zw;
    let src = textureSample(srcTexture, srcSampler, uv);
    var c = max(src.rgb, vec3f(0.0));
    if ((u32(params.flags) & 2u) != 0u) {
        c *= params.exposureScale;
        c = applyToneMappingMode(c, u32(params.toneMapping + 0.5));
    }
    if ((u32(params.flags) & 4u) != 0u) {
        c = linearToSrgb3(c);
    }
    if ((u32(params.flags) & 1u) != 0u) {
        c += vec3f(ditherNoise(pos.xy));
    }
    return vec4f(c, src.a);
}
