#include "common/binding/camera"
#include "common/binding/transform"
#include "common/vertex-out/base-line"

@vertex
fn vertexMain(
    @location(#{positionLocation}) position: vec3f,
    @location(#{colorLocation}) color: vec4f
) -> VertexOutBaseLine {
    var out: VertexOutBaseLine;
    let worldPos = transform.world * vec4f(position, 1.0);
    out.pos = camera.viewProjection * worldPos;
    out.vColor = color;
#ifdef USE_FOG
    out.positionWorld = worldPos.xyz;
#endif
    return out;
}