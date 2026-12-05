@group(0) @binding(0) var<uniform> mvpMatrix: mat4x4f;

#ifdef USE_SKINNING
#include "common/binding/skeleton-shadow"
#include "common/method/skinning"
#endif
#ifdef USE_INSTANCING
#include "common/method/instancing"
#endif

@vertex
fn vertexMain(
    @location(0) pos: vec3f
#ifdef USE_SKINNING
    , @location(#{jointsLocation}) joints: vec4<u32>
    , @location(#{weightsLocation}) weights: vec4f
#endif
#ifdef USE_INSTANCING
    , @location(#{instanceMatrix0}) instanceMat0: vec4f
    , @location(#{instanceMatrix1}) instanceMat1: vec4f
    , @location(#{instanceMatrix2}) instanceMat2: vec4f
    , @location(#{instanceMatrix3}) instanceMat3: vec4f
#endif
) -> @builtin(position) vec4f {
#ifdef USE_SKINNING
    let skinnedPos = (getSkinMatrix(joints, weights) * vec4f(pos, 1.0)).xyz;
#else
    let skinnedPos = pos;
#endif
#ifdef USE_INSTANCING
    let instanceMat = instanceMatrixFromColumns(instanceMat0, instanceMat1, instanceMat2, instanceMat3);
    return mvpMatrix * instanceMat * vec4f(skinnedPos, 1.0);
#else
    return mvpMatrix * vec4f(skinnedPos, 1.0);
#endif
}
