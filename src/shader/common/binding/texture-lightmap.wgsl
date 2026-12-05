// lightmap 贴图（ADR-0003 Phase 5）
//
// 只做**采样**：烘焙由外部工具完成。`HAS_LIGHTMAP` 由材质按「有没有 lightmapTexture」生成；
// UV 优先用第二套（`USE_UV2`，需要几何体提供 uv2），否则复用第一套 uv。
@group(#{bindGroupMaterial}) @binding(#{bindingMaterialTextureLightmap}) var textureLightmap: texture_2d<f32>;
