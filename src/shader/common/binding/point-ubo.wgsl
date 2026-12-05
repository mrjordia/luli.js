struct PointUBO {
    baseAlbedo:vec3f,
    opacity:f32,
    baseSize:f32,
    usePerspective:f32
};
@group(#{bindGroupMaterial}) @binding(#{bindingMaterialUbo}) var<uniform> ubo:PointUBO;