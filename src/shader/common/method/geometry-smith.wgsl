#include "common/method/geometry-schlick-ggx"

fn GeometrySmith(N:vec3f, V:vec3f, L:vec3f, roughness:f32) -> f32{
    let ggx2 = GeometrySchlickGGX(max(dot(N,V), 0.0), roughness);
    let ggx1 = GeometrySchlickGGX(max(dot(N,L), 0.0), roughness);
    return ggx1 * ggx2;
}