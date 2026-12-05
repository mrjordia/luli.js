struct BasicUBO{
    albedo: vec3f,
    opacity: f32,
    // 与 StandardUBO 对齐：basic / lambert 不使用 PBR 参数，用 pad 占位保证 clip 块偏移一致
    pbrParams: vec4f,
    // x = 世界空间平面数，y = 本地空间平面数，z = clipIntersection(0/1)，w = epsilon
    clipParams: vec4f,
    worldClipPlanes: array<vec4f, #{maxWorldClipPlaneCount}>,
    localClipPlanes: array<vec4f, #{maxLocalClipPlaneCount}>,
};

@group(#{bindGroupMaterial}) @binding(#{bindingMaterialUbo}) var<uniform> ubo: BasicUBO;