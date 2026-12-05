struct VertexOutParticle {
    @builtin(position) mvpPosition:vec4f,
    @location(0) albedo:vec4f,
    @location(1) uv:vec2f
#ifdef USE_FOG
    , @location(2) positionWorld: vec3f
#endif
};
