struct TransformMatrix {
  world: mat4x4f,
  normal: mat4x4f,
  receiveShadow: f32,
  pad0: f32,
  pad1: f32,
  pad2: f32,
};

@group(#{bindGroupTransform}) @binding(#{bindingTransformMatrix}) var<uniform> transform: TransformMatrix;