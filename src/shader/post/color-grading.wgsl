// Color Grading锛堟洕鍏?/ 瀵规瘮搴?/ gamma / 楗卞拰搴?/ 鑹茶皟 / 鎻愪寒锛?
// 璇存槑锛氬皻鏈帴 3D LUT 绾圭悊锛屽厛鎻愪緵鍙傛暟鍖栬皟鑹诧紱LUT 鍦ㄥ悗缁?Phase 鎺ュ叆銆?
#include "post/source-texture"
#include "post/frame-params"
#include "post/vertex"

const GRADING_LUM = vec3f(0.2126, 0.7152, 0.0722);

@fragment fn fragmentMain(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let uv = pos.xy / frame.resolution.xy;
    var color = textureSample(srcTexture, textureSampler, uv).rgb;

    // p0 = (exposureEV, contrast, saturation, lift)
    let exposure = frame.p0.x;
    let contrast = frame.p0.y;
    let saturation = frame.p0.z;
    let lift = frame.p0.w;

    // p1 = (tintR, tintG, tintB, gamma)
    let gamma = max(frame.p1.w, 0.0001);

    color = color * exp2(exposure);
    color = (color - 0.5) * contrast + 0.5;
    color = pow(max(color, vec3f(0.0)), vec3f(1.0 / gamma));

    let l = dot(color, GRADING_LUM);
    color = mix(vec3f(l), color, saturation);

    color = color * frame.p1.rgb + lift;
    return vec4f(max(color, vec3f(0.0)), 1.0);
}
