// 后处理统一帧参数（ADR-0002 §22 / Phase C3）
//
// 一个 Pass 一份（`UniformArena` 槽位，通过 dynamic offset 区分）：
//   resolution : 目标分辨率
//   p0 / p1    : 两个 vec4 参数
//
// 单个 UBO（48B）是刻意的：动态偏移一次即可定位整个 Pass 的参数，
// 避免两个 binding 各自带 offset 造成顺序耦合。
struct PostFrame {
    resolution: vec2f,
    /// 通用扩展通道（不算 padding）：SSAO 用 x 存采样数（S1）；
    /// 其它 Pass 忽略。布局总大小仍为 48B。
    extra: vec2f,
    p0: vec4f,
    p1: vec4f,
}

@group(#{bindGroupDefault}) @binding(#{frameBinding}) var<uniform> frame: PostFrame;
