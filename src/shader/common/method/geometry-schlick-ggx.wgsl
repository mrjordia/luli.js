fn GeometrySchlickGGX(NdotV:f32, roughness:f32) -> f32{
    let r = roughness + 1.0;
    let k = (r*r) / 8.0;
    let nom = NdotV;
    let denom = NdotV * (1.0 - k) + k;
    return nom / denom;
}