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
    /* ADR-0003 Phase 5：lightmap 强度；恰好落在预留区首 float（MATERIAL_UBO_RESERVED_FLOAT_OFFSET） */
    lightmapIntensity: f32,
    /* ADR-0003 Phase 6：IBL 环境强度（紧随其后，offset +1） */
    envMapIntensity: f32,
};

@group(#{bindGroupMaterial}) @binding(#{bindingMaterialUbo}) var<uniform> ubo: StandardUBO;