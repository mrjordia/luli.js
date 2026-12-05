// Bloom 浜害棰勮繃婊わ紙杞啙闃堝€?+ 浜害褰掍竴锛?
#include "post/source-texture"
#include "post/frame-params"
#include "post/vertex"

const BLOOM_LUM = vec3f(0.2126, 0.7152, 0.0722);

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / frame.resolution.xy;
    let color = textureSample(srcTexture, textureSampler, uv).rgb;
    let lum = dot(color, BLOOM_LUM);

    let threshold = frame.p0.x;
    let knee = max(frame.p0.y, 0.0001);
    // 杞啙锛氬湪 [threshold-knee, threshold+knee] 鍐呭钩婊戣繃娓★紝閬垮厤楂樺厜杈圭紭绐佸彉/闂儊
    let soft = clamp(lum - threshold + knee, 0.0, 2.0 * knee);
    let contribution = max(soft * soft / (4.0 * knee + 0.0001), lum - threshold);
    let weight = max(contribution, 0.0) / max(lum, 0.0001);

    return vec4f(color * weight, 1.0);
}
