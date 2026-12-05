// 材质侧最终输出变换。
// LDR_SRGB / AUTO：OUTPUT_TONEMAP（+ 直接写 Canvas 时 OUTPUT_SRGB）。
// HDR：OUTPUT_HDR，保持线性（OutputPass 处理）。

#include "common/method/color"
#include "common/method/tonemap-core"
#include "common/binding/output"

fn applyToneMapping(color: vec3f) -> vec3f {
    return applyToneMappingMode(color, u32(output.toneMapping + 0.5));
}

fn finalizeColor(color: vec3f) -> vec3f {
#ifdef OUTPUT_TONEMAP
    var c = max(color, vec3f(0.0)) * output.exposureScale;
    c = applyToneMapping(c);
#ifdef OUTPUT_SRGB
    c = linearToSrgb3(c);
#endif
    return c;
#else
    return color;
#endif
}
