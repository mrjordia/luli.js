struct VertexOutBasePoint {
    @builtin(position) pos: vec4f,
    @location(0) vColor: vec4f
#ifdef USE_FOG
    , @location(1) positionWorld: vec3f
#endif
};