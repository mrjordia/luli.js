// sRGB ↔ 线性转换（Phase 1）。
// 仅用于颜色类输入/输出；Alpha 永远不参与转换。

fn srgbToLinearComponent(c: f32) -> f32 {
    let x = clamp(c, 0.0, 1.0);
    return select(x / 12.92, pow((x + 0.055) / 1.055, 2.4), x > 0.04045);
}

fn linearToSrgbComponent(c: f32) -> f32 {
    let x = clamp(c, 0.0, 1.0);
    return select(x * 12.92, 1.055 * pow(x, 1.0 / 2.4) - 0.055, x > 0.0031308);
}

fn srgbToLinear3(c: vec3f) -> vec3f {
    return vec3f(
        srgbToLinearComponent(c.r),
        srgbToLinearComponent(c.g),
        srgbToLinearComponent(c.b)
    );
}

fn linearToSrgb3(c: vec3f) -> vec3f {
    return vec3f(
        linearToSrgbComponent(c.r),
        linearToSrgbComponent(c.g),
        linearToSrgbComponent(c.b)
    );
}

fn srgbToLinear4(c: vec4f) -> vec4f {
    return vec4f(srgbToLinear3(c.rgb), c.a);
}
