
// 与 `post/sample-params` 的区别：不含 `resolution` —— 分辨率与参数统一在
// `post/frame-params` 的 `PostFrame`（48B，动态偏移）里。
@group(#{bindGroupDefault}) @binding(#{srcTextureBinding}) var srcTexture: texture_2d<f32>;
@group(#{bindGroupDefault}) @binding(#{samplerBinding}) var textureSampler: sampler;
