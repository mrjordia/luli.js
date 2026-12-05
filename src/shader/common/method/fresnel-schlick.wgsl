fn fresnelSchlick(cosTheta:f32, F0:vec3f) -> vec3f{
    return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}