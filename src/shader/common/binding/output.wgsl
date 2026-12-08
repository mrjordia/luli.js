struct OutputUniform {
    // exp2(exposureEV)
    exposureScale: f32,
    // TONE_MAPPING_ID
    toneMapping: f32,
    flags: f32,
    pad: f32,
}

@group(#{bindGroupCamera}) @binding(#{bindingCameraOutput}) var<uniform> output: OutputUniform;
