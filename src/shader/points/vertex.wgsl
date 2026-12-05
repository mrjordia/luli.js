#include "common/binding/camera"
#include "common/binding/transform"
#include "common/vertex-out/point"
#include "common/binding/point-ubo"
#include "common/method/color"

@vertex
fn vertexMain(
    @location(#{positionLocation}) quadPos:vec3f,
    @location(#{uvLocation}) localUv:vec2f,
    @location(#{instancePositionLocation}) instancePos:vec3f,
    @location(#{instanceColorLocation}) instanceColor:vec4f,
    @location(#{instanceSizeLocation}) instanceSize:f32,
    @location(#{instanceUvLocation}) instanceUv:vec4f
) -> VertexOutPoint {
    var out:VertexOutPoint;
    let worldParticlePos = (transform.world * vec4f(instancePos, 1.0)).xyz;

    let camWorldPos = camera.inverseView[3].xyz;
    let viewDir = normalize(worldParticlePos - camWorldPos);

    let upBase = vec3f(0,1,0);
    let right = normalize(cross(upBase, viewDir));
    let up = normalize(cross(viewDir, right));

    var particleSize = ubo.baseSize * instanceSize;
    if(ubo.usePerspective > 0.5){
        let dist = length(worldParticlePos - camWorldPos);
        particleSize /= dist;
    }

    let worldOffset = right * quadPos.x * particleSize + up * quadPos.y * particleSize;
    let finalWorldPos = worldParticlePos + worldOffset;

    out.mvpPosition = camera.viewProjection * vec4f(finalWorldPos, 1.0);
    var baseAlbedo = ubo.baseAlbedo;
#ifdef DECODE_ALBEDO_COLOR_SRGB
    baseAlbedo = srgbToLinear3(baseAlbedo);
#endif
    var instanceColorLinear = instanceColor;
#ifdef DECODE_INSTANCE_COLOR_SRGB
    instanceColorLinear.rgb = srgbToLinear3(instanceColorLinear.rgb);
#endif
    out.albedo = vec4f(baseAlbedo, ubo.opacity) * instanceColorLinear;
    out.uv =localUv * instanceUv.xy + instanceUv.zw;
#ifdef USE_FOG
    out.positionWorld = finalWorldPos;
#endif
    return out;
}