// Bloom 鍗囬噰鏍凤細9-tap tent 铻嶅悎 + 涓庣粏涓€绾х粨鏋滅疮鍔?
#include "post/source-texture"
#include "post/frame-params"
@group(#{bindGroupDefault}) @binding(#{extraTextureBinding0}) var fineTexture: texture_2d<f32>;
#include "post/vertex"

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / frame.resolution.xy;
    // frame.p0.xy = 缁嗕竴绾х汗鐞嗙殑 texel 灏哄锛沺arams.p0.z = scatter
    let t = frame.p0.xy;
    let scatter = frame.p0.z;

    // 9-tap tent锛? 2 1 / 2 4 2 / 1 2 1锛夆啋 褰掍竴鍖?/16
    var low = vec3f(0.0);
    low += textureSample(srcTexture, textureSampler, uv + vec2f(-t.x, -t.y)).rgb * 1.0;
    low += textureSample(srcTexture, textureSampler, uv + vec2f( 0.0, -t.y)).rgb * 2.0;
    low += textureSample(srcTexture, textureSampler, uv + vec2f( t.x, -t.y)).rgb * 1.0;
    low += textureSample(srcTexture, textureSampler, uv + vec2f(-t.x,  0.0)).rgb * 2.0;
    low += textureSample(srcTexture, textureSampler, uv).rgb * 4.0;
    low += textureSample(srcTexture, textureSampler, uv + vec2f( t.x,  0.0)).rgb * 2.0;
    low += textureSample(srcTexture, textureSampler, uv + vec2f(-t.x,  t.y)).rgb * 1.0;
    low += textureSample(srcTexture, textureSampler, uv + vec2f( 0.0,  t.y)).rgb * 2.0;
    low += textureSample(srcTexture, textureSampler, uv + vec2f( t.x,  t.y)).rgb * 1.0;
    low = low / 16.0;

    let fine = textureSample(fineTexture, textureSampler, uv).rgb;
    return vec4f(low * scatter + fine, 1.0);
}
