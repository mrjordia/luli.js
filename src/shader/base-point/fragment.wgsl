#include "common/vertex-out/base-point"
#include "common/method/tonemap"
#ifdef USE_FOG
#include "common/method/fog"
#endif

@fragment
fn fragmentMain(in: VertexOutBasePoint) -> @location(0) vec4f {
    var color = in.vColor;
#ifdef DECODE_VERTEX_COLOR_SRGB
    color.rgb = srgbToLinear3(color.rgb);
#endif
#ifdef USE_FOG
    color.rgb = applyFog(color.rgb, in.positionWorld);
#endif
    return vec4f(finalizeColor(color.rgb), color.a);
}