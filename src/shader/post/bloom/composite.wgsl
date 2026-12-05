// Bloom 鍚堟垚锛歴cene 涓庣疮绉?bloom 娣峰悎锛坰catter锛? 寮哄害鍙犲姞
#include "post/source-texture"
#include "post/frame-params"
@group(#{bindGroupDefault}) @binding(#{extraTextureBinding0}) var bloomTexture: texture_2d<f32>;
#include "post/vertex"

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / frame.resolution.xy;
    let scene = textureSample(srcTexture, textureSampler, uv).rgb;
    let bloom = textureSample(bloomTexture, textureSampler, uv).rgb;

    // frame.p0.x = intensity锛宲arams.p0.y = scatterBloom
    let intensity = max(frame.p0.x, 0.0);
    let scatter = clamp(frame.p0.y, 0.0, 1.0);

    let mixed = mix(scene, bloom, scatter);
    return vec4f(mixed + bloom * intensity, 1.0);
}
