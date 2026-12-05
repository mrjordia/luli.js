struct CameraMatrix{
    view: mat4x4<f32>,
    inverseView:mat4x4<f32>,
    projection:mat4x4<f32>,
    inverseProjection:mat4x4<f32>,
    viewProjection:mat4x4<f32>,
}

@group(#{bindGroupCamera}) @binding(#{bindingCameraViewProjection}) var<uniform> camera: CameraMatrix;