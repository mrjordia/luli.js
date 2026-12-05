// FXAA锛圠ottes 3.11 鎺у埗鍙板彉浣撶殑绱у噾瀹炵幇锛?
//
// 娉ㄦ剰锛氳繖閲?*蹇呴』**鐢?`textureSampleLevel(..., 0.0)` 鑰屼笉鏄?`textureSample`锛?
// 涓嬫柟銆屽钩鍧﹀尯鍩熸彁鍓?return銆嶆槸**闈炲潎鍖€鎺у埗娴?*锛岃€?`textureSample` 渚濊禆闅愬紡瀵兼暟锛?
// WGSL 瑙勫畾瀹冨彧鑳藉湪 uniform control flow 涓皟鐢紙鍚﹀垯 createShaderModule 鎶ラ敊锛夈€?
// 鍚庡鐞嗛摼鐨勬簮绾圭悊娌℃湁 mipmap锛宭evel 0 涓庨殣寮忛噰鏍风瓑浠枫€?
#include "post/source-texture"
#include "post/frame-params"
#include "post/vertex"

const FXAA_LUM = vec3f(0.299, 0.587, 0.114);

fn lumaOf(color: vec3f) -> f32 {
    return dot(color, FXAA_LUM);
}

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / frame.resolution.xy;
    // frame.p0.xy = texel 灏哄锛沺arams.p0.z = 杈圭紭闃堝€?
    let t = frame.p0.xy;
    let threshold = frame.p0.z;

    let center = textureSampleLevel(srcTexture, textureSampler, uv, 0.0);
    let lC = lumaOf(center.rgb);

    let lN = lumaOf(textureSampleLevel(srcTexture, textureSampler, uv + vec2f(0.0, -t.y), 0.0).rgb);
    let lS = lumaOf(textureSampleLevel(srcTexture, textureSampler, uv + vec2f(0.0,  t.y), 0.0).rgb);
    let lE = lumaOf(textureSampleLevel(srcTexture, textureSampler, uv + vec2f( t.x, 0.0), 0.0).rgb);
    let lW = lumaOf(textureSampleLevel(srcTexture, textureSampler, uv + vec2f(-t.x, 0.0), 0.0).rgb);

    let lMin = min(lC, min(min(lN, lS), min(lE, lW)));
    let lMax = max(lC, max(max(lN, lS), max(lE, lW)));

    // 骞冲潶鍖哄煙鐩存帴杩斿洖锛堥潪鍧囧寑鎺у埗娴侊紱鍥犳涓婇潰鐨勯噰鏍烽兘鐢ㄦ樉寮?LOD锛?
    if (lMax - lMin < max(threshold, lMax * 0.125)) {
        return center;
    }

    let edgeH = abs(lN + lS - 2.0 * lC);
    let edgeV = abs(lE + lW - 2.0 * lC);
    let direction = select(vec2f(t.x, 0.0), vec2f(0.0, t.y), edgeH >= edgeV);

    let rgbA = 0.5 * (
        textureSampleLevel(srcTexture, textureSampler, uv + direction * (1.0 / 3.0 - 0.5), 0.0).rgb
        + textureSampleLevel(srcTexture, textureSampler, uv + direction * (2.0 / 3.0 - 0.5), 0.0).rgb
    );
    let rgbB = rgbA * 0.5 + 0.25 * (
        textureSampleLevel(srcTexture, textureSampler, uv + direction * -0.5, 0.0).rgb
        + textureSampleLevel(srcTexture, textureSampler, uv + direction * 0.5, 0.0).rgb
    );

    let lB = lumaOf(rgbB);
    let useA = !(lB >= lMin && lB <= lMax);
    let result = select(rgbB, rgbA, useA);

    return vec4f(result, center.a);
}

