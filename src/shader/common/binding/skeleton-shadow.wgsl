struct Skeleton {
  bones: array<mat4x4f, #{maxBoneCount}>,
};

@group(#{bindGroupShadowSkeleton}) @binding(#{bindingSkeletonBones}) var<uniform> skeleton: Skeleton;
