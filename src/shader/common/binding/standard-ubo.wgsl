struct StandardUBO{
    albedo: vec3f,
    opacity: f32,
    metallic: f32,
    roughness: f32,
    reflectionMipLevelCount: f32,
    reflectionIntensity: f32,
    // x = 世界空间平面数，y = 本地空间平面数，z = clipIntersection(0/1)，w = epsilon
    clipParams: vec4f,
    worldClipPlanes: array<vec4f, #{maxWorldClipPlaneCount}>,
    localClipPlanes: array<vec4f, #{maxLocalClipPlaneCount}>,
    lightmapIntensity: f32,
    envMapIntensity: f32,
};

@group(#{bindGroupMaterial}) @binding(#{bindingMaterialUbo}) var<uniform> ubo: StandardUBO;