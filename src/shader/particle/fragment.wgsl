#include "common/vertex-out/particle"
#include "common/binding/texture-albedo"
#include "common/binding/texture-sampler"
#include "common/method/color"
#include "common/method/tonemap"
#ifdef USE_FOG
#include "common/method/fog"
#endif

@fragment
fn fragmentMain(in:VertexOutParticle) -> @location(0) vec4f {
    var texCol = textureSample(textureAlbedo, textureSampler, in.uv);
#ifdef DECODE_ALBEDO_SRGB
    texCol.rgb = srgbToLinear3(texCol.rgb);
#endif
    var finalColor = texCol * in.albedo;
    if(finalColor.a < 0.01){
        discard;
    }
#ifdef USE_FOG
    finalColor = vec4f(applyFog(finalColor.rgb, in.positionWorld), finalColor.a);
#endif
    finalColor.rgb = finalizeColor(finalColor.rgb);
    return finalColor;
}
