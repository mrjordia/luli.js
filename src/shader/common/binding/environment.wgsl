// 环境 / IBL 绑定（ADR-0003 Phase 3）
//
// 位置：与灯光同组（`bindGroupLight` = group 1）。`maxBindGroups = 4` 已满，
// 所以环境复用「scene 组」而不是新开第 5 组（见 ADR-0003 §3）。
//
// `EnvironmentUniform.params`：
//   x = intensity（环境整体强度；材质侧再乘 `ubo.reflectionIntensity`）
//   y = specularMipCount（roughness → mip 的映射范围）
//   z = flags（bit0 = 有 specular cube，bit1 = 有 SH9；0 表示无环境 → 全部返回 0）
//   w = rotation（环境绕 +Y 的旋转弧度；Phase 6）
//
// 数据来源：`EnvironmentRegistry` 生成的 PMREM cube + SH9 + 全局 BRDF LUT。

struct EnvironmentUniform {
    sh: array<vec4f, 9>,
    params: vec4f,
}

@group(#{bindGroupLight}) @binding(#{bindingLightEnvironment}) var<uniform> environment: EnvironmentUniform;
@group(#{bindGroupLight}) @binding(#{bindingLightEnvSpecular}) var envSpecular: texture_cube<f32>;
@group(#{bindGroupLight}) @binding(#{bindingLightEnvBrdfLut}) var envBrdfLut: texture_2d<f32>;
@group(#{bindGroupLight}) @binding(#{bindingLightEnvSampler}) var envSampler: sampler;

// SH9 基函数常数（与 `environment/sh9.ts` 保持逐字一致）
const SH_Y00: f32 = 0.282095;
const SH_Y1: f32 = 0.488603;
const SH_Y2A: f32 = 1.092548;
const SH_Y20: f32 = 0.315392;
const SH_Y22: f32 = 0.546274;

// Lambert 余弦卷积系数：band0 = π、band1 = 2π/3、band2 = π/4
const SH_A0: f32 = 3.14159265;
const SH_A1: f32 = 2.09439510;
const SH_A2: f32 = 0.78539816;

/// 世界方向 → 环境空间（环境绕 +Y 旋转了 `params.w` 弧度；Phase 6）
/// 与 `environment/rotation.ts` 的 `rotateEnvironmentDirection` 逐字对应。
fn rotateEnvDir(d: vec3f) -> vec3f {
    let a = environment.params.w;
    let c = cos(a);
    let s = sin(a);
    return vec3f(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
}

/// SH9 → 某方向的**辐照度**（已含余弦卷积，可直接乘 albedo）
fn shIrradiance(nWorld: vec3f) -> vec3f {
    let n = rotateEnvDir(nWorld);
    var e = environment.sh[0].rgb * (SH_Y00 * SH_A0);
    e = e + environment.sh[1].rgb * (SH_Y1 * n.y) * SH_A1;
    e = e + environment.sh[2].rgb * (SH_Y1 * n.z) * SH_A1;
    e = e + environment.sh[3].rgb * (SH_Y1 * n.x) * SH_A1;
    e = e + environment.sh[4].rgb * (SH_Y2A * n.x * n.y) * SH_A2;
    e = e + environment.sh[5].rgb * (SH_Y2A * n.y * n.z) * SH_A2;
    e = e + environment.sh[6].rgb * (SH_Y20 * (3.0 * n.z * n.z - 1.0)) * SH_A2;
    e = e + environment.sh[7].rgb * (SH_Y2A * n.x * n.z) * SH_A2;
    e = e + environment.sh[8].rgb * (SH_Y22 * (n.x * n.x - n.y * n.y)) * SH_A2;
    return max(e, vec3f(0.0));
}

/// split-sum 镜面环境反射：预过滤 cube × BRDF LUT（DFG）
fn environmentSpecular(N: vec3f, V: vec3f, roughness: f32, F0: vec3f) -> vec3f {
    let ndotv = clamp(dot(N, V), 1e-4, 1.0);
    let r = clamp(roughness, 0.0, 1.0);
    let dfg = textureSampleLevel(envBrdfLut, envSampler, vec2f(ndotv, r), 0.0).rg;

    let mipCount = max(environment.params.y, 1.0);
    let mip = r * (mipCount - 1.0);
    let pre = textureSampleLevel(envSpecular, envSampler, rotateEnvDir(reflect(-V, N)), mip).rgb;

    return pre * (F0 * dfg.x + dfg.y);
}
