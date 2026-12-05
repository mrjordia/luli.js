// 色调映射核心：不依赖 uniform/bind group，供材质与 PresentPass 复用。

fn hableCurve(x: vec3f) -> vec3f {
    let A = 0.15;
    let B = 0.50;
    let C = 0.10;
    let D = 0.20;
    let E = 0.02;
    let F = 0.30;
    return ((x * (A * x + C * B) + D * E) / (x * (A * x + B) + D * F)) - E / F;
}

fn applyToneMappingMode(color: vec3f, mode: u32) -> vec3f {
    let c = max(color, vec3f(0.0));

    if (mode == 0u) {
        // NONE
        return c;
    }
    if (mode == 1u) {
        // Reinhard（逐通道，兼容旧 Standard 行为）
        return c / (c + vec3f(1.0));
    }
    if (mode == 2u) {
        // Reinhard luminance（保留高光色相）
        let luma = dot(c, vec3f(0.2126, 0.7152, 0.0722));
        if (luma <= 1e-4) {
            return vec3f(0.0);
        }
        let mapped = luma / (1.0 + luma);
        return c * (mapped / luma);
    }
    if (mode == 3u) {
        // ACES Filmic（Narkowicz 近似）
        let a = c * (2.51 * c + vec3f(0.03));
        let b = c * (2.43 * c + vec3f(0.59)) + vec3f(0.14);
        return clamp(a / b, vec3f(0.0), vec3f(1.0));
    }

    // FILMIC（Hable / Uncharted2 风格）
    let white = hableCurve(vec3f(11.2));
    return clamp(hableCurve(c * 2.0) / white, vec3f(0.0), vec3f(1.0));
}
