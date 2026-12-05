 @vertex fn vertexMain(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    let positions = array(
        vec2f(-1.0, -1.0),
        vec2f( 3.0, -1.0),
        vec2f(-1.0,  3.0)
    );
    return vec4f(positions[i], 0.0, 1.0);
}