// Bloom 闄嶉噰鏍凤細4-tap 鍙岀嚎鎬х洅寮?+ Karis 浜害闄愬箙锛堟姂鍒?firefly锛?
#include "post/source-texture"
#include "post/frame-params"
#include "post/vertex"

const BLOOM_LUM = vec3f(0.2126, 0.7152, 0.0722);

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / frame.resolution.xy;
    // frame.p0.xy = **婧?*绾圭悊鐨?texel 灏哄
    let t = frame.p0.xy;

    let c0 = textureSample(srcTexture, textureSampler, uv + vec2f(-t.x, -t.y));
    let c1 = textureSample(srcTexture, textureSampler, uv + vec2f( t.x, -t.y));
    let c2 = textureSample(srcTexture, textureSampler, uv + vec2f(-t.x,  t.y));
    let c3 = textureSample(srcTexture, textureSampler, uv + vec2f( t.x,  t.y));

    // Karis 骞冲潎锛氭寜 1/(1+luma) 鍔犳潈锛屽崟涓秴浜儚绱犱笉浼氭嫋鍑洪暱鏉?
    let w0 = 1.0 / (1.0 + dot(c0.rgb, BLOOM_LUM));
    let w1 = 1.0 / (1.0 + dot(c1.rgb, BLOOM_LUM));
    let w2 = 1.0 / (1.0 + dot(c2.rgb, BLOOM_LUM));
    let w3 = 1.0 / (1.0 + dot(c3.rgb, BLOOM_LUM));

    let sum = c0.rgb * w0 + c1.rgb * w1 + c2.rgb * w2 + c3.rgb * w3;
    let total = w0 + w1 + w2 + w3;

    return vec4f(sum / max(total, 0.0001), 1.0);
}
