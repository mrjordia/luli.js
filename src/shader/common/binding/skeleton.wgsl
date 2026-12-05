struct Skeleton {
  bones: array<mat4x4f, #{maxBoneCount}>,
};

@group(#{bindGroupTransform}) @binding(#{bindingTransformSkeleton}) var<uniform> skeleton: Skeleton;
