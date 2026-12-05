struct VertexOutMeshStandard {
    @builtin(position) mvpPosition: vec4f,
    @location(0) positionWorld: vec3f,
    @location(1) normalWorld: vec3f,
#ifdef USE_TANGENT
    @location(2) tangentWorld: vec3f,
    @location(3) bitangentWorld: vec3f,
#endif
    @location(4) uv: vec2f,
#ifdef USE_INSTANCE_COLOR
    @location(5) instanceColor: vec4f,
#endif
#ifdef USE_CLIP_PLANES_LOCAL
    @location(6) positionObject: vec3f,
#endif
#ifdef USE_VERTEX_COLOR
    @location(7) vertexColor: vec4f,
#endif
#ifdef USE_UV2
    /* 第二套 UV（lightmap，ADR-0003 Phase 5） */
    @location(8) uv2: vec2f,
#endif
}