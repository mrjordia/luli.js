struct FogUniform {
    // rgb = 雾色；a = 是否启用（0/1）
    colorAndEnabled: vec4f,
    // x = near（视图空间 Z），y = far，z = density，w = 类型（0 线性 / 1 FogExp2 / 2 经典指数）
    params: vec4f,
}

@group(#{bindGroupCamera}) @binding(#{bindingCameraFog}) var<uniform> fog: FogUniform;