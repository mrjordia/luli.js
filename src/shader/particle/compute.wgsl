struct Params {
    gravity: vec4f,        // xyz = gravity, w = drag
    direction: vec4f,      // xyz = normalized direction, w = spread
    startColor: vec4f,
    endColor: vec4f,
    shapeSize: vec4f,      // xyz = box size, w = sphere radius
    misc0: vec4f,          // dt, time, activeCount, capacity
    misc1: vec4f,          // speedMin, speedMax, lifetimeMin, lifetimeMax
    misc2: vec4f,          // startSize, endSize, sizeVariance, rotationMin
    misc3: vec4f,          // rotationMax, angularSpeedMin, angularSpeedMax, sizeCurve
    misc4: vec4f,          // colorCurve, seed, shape, atlasColumns
    misc5: vec4f,          // atlasRows, atlasFps, randomStartFrame, unused
};

// 每粒子物理状态（48 B）
struct ParticleState {
    posVel: vec4f,   // xyz = position
    velAge: vec4f,   // xyz = velocity, w = age
    lifeRot: vec4f,  // x = life, y = rotation, z = angularSpeed, w = random01
};

// 与渲染顶点布局严格对应（64 B / 16 floats）
struct InstanceData {
    posColorR: vec4f,    // position.xyz, color.r
    colorGaSize: vec4f,  // color.gba, size
    uvRect: vec4f,       // scale.xy, offset.xy
    misc: vec4f,         // rotation, life01, 0, 0
};

@group(0) @binding(0) var<storage, read_write> states: array<ParticleState>;
@group(0) @binding(1) var<storage, read_write> instances: array<InstanceData>;
@group(0) @binding(2) var<uniform> params: Params;

const PI: f32 = 3.14159265359;

fn rand01(seed: u32, k: u32) -> f32 {
    var x = seed ^ (k * 747796405u);
    x ^= x >> 16u;
    x *= 2246822519u;
    x ^= x >> 13u;
    x *= 3266489917u;
    x ^= x >> 16u;
    return f32(x & 0x00FFFFFFu) / 16777215.0;
}

fn curveValue(mode: f32, t: f32) -> f32 {
    let x = clamp(t, 0.0, 1.0);
    if (mode > 1.5) {
        let inv = 1.0 - x;
        return 1.0 - inv * inv;
    }
    if (mode > 0.5) {
        return x * x;
    }
    return x;
}

fn respawn(seed: u32) -> ParticleState {
    let shape = u32(params.misc4.z);

    var pos = vec3f(0.0);
    if (shape == 1u) {
        let u = rand01(seed, 1u) * 2.0 - 1.0;
        let phi = rand01(seed, 2u) * 2.0 * PI;
        let r = params.shapeSize.w * pow(rand01(seed, 3u), 0.3333333);
        let s = sqrt(max(0.0, 1.0 - u * u));
        pos = vec3f(r * s * cos(phi), r * u, r * s * sin(phi));
    } else if (shape == 2u) {
        let boxRand = vec3f(rand01(seed, 4u), rand01(seed, 5u), rand01(seed, 6u)) - vec3f(0.5);
        pos = boxRand * params.shapeSize.xyz;
    }

    let dir = normalize(params.direction.xyz);
    let fallback = select(vec3f(0.0, 1.0, 0.0), vec3f(1.0, 0.0, 0.0), abs(dir.y) > 0.99);
    let right = normalize(cross(dir, fallback));
    let up = normalize(cross(right, dir));

    var speedDir = dir;
    let spread = params.direction.w;
    if (spread > 0.0) {
        let cosMax = cos(min(spread, PI));
        let cosTheta = 1.0 - rand01(seed, 7u) * (1.0 - cosMax);
        let sinTheta = sqrt(max(0.0, 1.0 - cosTheta * cosTheta));
        let phi = rand01(seed, 8u) * 2.0 * PI;
        speedDir = normalize(dir * cosTheta + right * (cos(phi) * sinTheta) + up * (sin(phi) * sinTheta));
    }

    let speed = mix(params.misc1.x, params.misc1.y, rand01(seed, 9u));
    let life = mix(params.misc1.z, params.misc1.w, rand01(seed, 10u));

    var st: ParticleState;
    st.posVel = vec4f(pos, 0.0);
    st.velAge = vec4f(speedDir * speed, 0.0);
    st.lifeRot = vec4f(
        life,
        mix(params.misc2.w, params.misc3.x, rand01(seed, 11u)),
        mix(params.misc3.y, params.misc3.z, rand01(seed, 12u)),
        rand01(seed, 13u)
    );
    return st;
}

@compute @workgroup_size(64)
fn computeMain(@builtin(global_invocation_id) gid: vec3u) {
    let index = gid.x;
    let activeSlots = u32(params.misc0.z);
    let capacity = u32(params.misc0.w);
    if (index >= activeSlots || index >= capacity) {
        return;
    }

    var st = states[index];
    var age = st.velAge.w;

    if (st.lifeRot.x <= 0.0 || age >= st.lifeRot.x) {
        let timeSeed = u32(params.misc0.y * 1000.0);
        let seed = u32(params.misc4.y) ^ (index * 747796405u) ^ timeSeed;
        st = respawn(seed);
        age = 0.0;
    }

    let dt = params.misc0.x;
    var vel = st.velAge.xyz + params.gravity.xyz * dt;
    vel *= 1.0 / (1.0 + params.gravity.w * dt);
    let pos = st.posVel.xyz + vel * dt;
    age += dt;

    st.posVel = vec4f(pos, 0.0);
    st.velAge = vec4f(vel, age);
    states[index] = st;

    let life = max(st.lifeRot.x, 0.0001);
    let t = clamp(age / life, 0.0, 1.0);
    let sizeT = curveValue(params.misc3.w, t);
    let colorT = curveValue(params.misc4.x, t);
    let variance = 1.0 + (st.lifeRot.w * 2.0 - 1.0) * params.misc2.z;
    let size = mix(params.misc2.x, params.misc2.y, sizeT) * variance;
    let color = mix(params.startColor, params.endColor, colorT);

    let columns = params.misc4.w;
    let rows = params.misc5.x;
    var uvScale = vec2f(1.0);
    var uvOffset = vec2f(0.0);
    if (columns > 0.0 && rows > 0.0) {
        uvScale = vec2f(1.0 / columns, 1.0 / rows);
        let frameCount = columns * rows;
        var frame = 0.0;
        let fps = params.misc5.y;
        if (fps > 0.0) {
            let f = floor(age * fps);
            frame = f - floor(f / frameCount) * frameCount;
        } else if (params.misc5.z > 0.5) {
            frame = floor(st.lifeRot.w * frameCount);
        }
        let col = frame - floor(frame / columns) * columns;
        let row = floor(frame / columns);
        uvOffset = vec2f(col / columns, row / rows);
    }

    var inst: InstanceData;
    inst.posColorR = vec4f(pos, color.r);
    inst.colorGaSize = vec4f(color.g, color.b, color.a, size);
    inst.uvRect = vec4f(uvScale, uvOffset);
    inst.misc = vec4f(st.lifeRot.y, t, 0.0, 0.0);
    instances[index] = inst;
}
