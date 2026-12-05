#include "post/vertex"

@group(#{bindGroupDefault}) @binding(#{srcTextureBinding}) var srcTexture: texture_2d<f32>;
@group(#{bindGroupDefault}) @binding(#{samplerBinding}) var textureSampler: sampler;
@group(#{bindGroupDefault}) @binding(#{resolutionBinding}) var<uniform> resolution: vec2f;

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / resolution;  
    let uvc = vec2f(uv.x, uv.y);
    return textureSample(srcTexture, textureSampler, uvc);
}