import { InstanceBuffer } from '../geometry/instance-buffer';
import * as Algebra from '../math/algebra';
import { EPSILON } from '../math/algebra';
import { Aabb } from '../math/aabb';
import { Matrix44 } from '../math/matrix44';
import { Quaternion } from '../math/quaternion';
import { Sphere } from '../math/sphere';
import { Vector3 } from '../math/vector3';
import {
    computeParticleFixedBounds,
    evaluateParticleCurve,
    PARTICLE_BOUNDS_MODE,
    PARTICLE_EMITTER_SHAPE,
    PARTICLE_MESH_ROTATION_MODE,
    PARTICLE_SIMULATION_SPACE,
    ParticleEmitterConfig,
    resolveParticleEmitterConfig,
} from './particle-config';

function createRandom(seed: number): () => number {
    let state = (seed >>> 0) || 1;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 0xffffffff;
    };
}

function growFloatArray(source: Float32Array, length: number): Float32Array {
    const next = new Float32Array(length);
    next.set(source);
    return next;
}

/**
 * CPU 网格粒子模拟器：粒子状态以 3D 姿态（四元数）推进，输出实例矩阵 + 颜色。
 *
 * 与 billboard `ParticleEmitter` 的关系：
 *  - 复用同一套配置与物理公式（重力/阻力/寿命/颜色/尺寸曲线/形状/锥形方向）；
 *  - `startSize/endSize` 在网格模式下表示**缩放倍数**（不是世界直径）；
 *  - 朝向支持随机 3D 翻滚与“局部 +Y 对齐速度”；
 *  - 渲染数据写入 `InstanceBuffer`（mat4 + rgba），由 `InstanceBinding` 走实例化/阴影管线。
 *
 * 限制：仅 LOCAL 空间；仅 FIXED 包围体。
 */
export class ParticleMeshEmitter {
    public readonly instanceBuffer: InstanceBuffer;

    public lastSpawned = 0;
    public lastRemoved = 0;
    public lastOverflow = 0;

    private readonly _config: ParticleEmitterConfig;
    private readonly _random: () => number;
    private readonly _sizeRadiusFactor: number;
    private readonly _gravity = new Vector3();
    private readonly _direction = new Vector3();
    private readonly _directionRight = new Vector3();
    private readonly _directionUp = new Vector3();
    private readonly _tmpPosition = new Vector3();
    private readonly _tmpDirection = new Vector3();
    private readonly _tmpAxis = new Vector3();
    private readonly _upAxis = new Vector3(0, 1, 0);
    private readonly _tmpPos = new Vector3();
    private readonly _tmpScale = new Vector3();
    private readonly _tmpQuat = new Quaternion();
    private readonly _tmpDelta = new Quaternion();
    private readonly _matrix = new Matrix44();
    private readonly _boundsSphere = new Sphere(0, 0, 0, 0);
    private readonly _boundsAabb = new Aabb(0, 0, 0, 0, 0, 0);

    private _capacity: number;
    private _count = 0;
    private _age!: Float32Array;
    private _life!: Float32Array;
    private _positions!: Float32Array;
    private _velocities!: Float32Array;
    private _quats!: Float32Array;
    private _angularVelocities!: Float32Array;
    private _startScales!: Float32Array;
    private _endScales!: Float32Array;
    private _startColors!: Float32Array;
    private _endColors!: Float32Array;
    private _matrixData!: Float32Array;
    private _colorData!: Float32Array;

    private _time = 0;
    private _emitTime = 0;
    private _accumulator = 0;
    private _emitAccumulator = 0;
    private _paused = false;
    private _emitting = true;
    private _destroyed = false;

    constructor(
        instanceBuffer: InstanceBuffer,
        config: Partial<ParticleEmitterConfig> = {},
        sizeRadiusFactor: number = 1
    ) {
        this.instanceBuffer = instanceBuffer;
        this._config = resolveParticleEmitterConfig({
            ...config,
            simulationSpace: PARTICLE_SIMULATION_SPACE.LOCAL,
            boundsMode: PARTICLE_BOUNDS_MODE.FIXED,
        });
        this._random = createRandom(this._config.seed);
        this._sizeRadiusFactor = Math.max(0.0001, sizeRadiusFactor);
        this._capacity = instanceBuffer.capacity;
        this._allocate(this._capacity);

        Algebra.Copy(this._config.direction, this._direction);
        Algebra.Copy(this._config.gravity, this._gravity);
        this._prepareDirectionBasis();
        this._resetBounds();

        this._emitting = this._config.autoPlay;
        if (this._config.prewarm > 0) this.prewarm(this._config.prewarm);
        this.lastSpawned = 0;
        this.lastRemoved = 0;
        this.lastOverflow = 0;
    }

    public get config(): Readonly<ParticleEmitterConfig> {
        return this._config;
    }

    public get aliveCount(): number {
        return this._count;
    }

    public get time(): number {
        return this._time;
    }

    public get isPlaying(): boolean {
        return !this._paused && this._emitting;
    }

    public get isPaused(): boolean {
        return this._paused;
    }

    public get localBoundingSphere(): Sphere {
        return this._boundsSphere;
    }

    public get localAabb(): Aabb {
        return this._boundsAabb;
    }

    public play(): void {
        if (this._destroyed) return;
        this._paused = false;
        this._emitting = true;
    }

    public pause(): void {
        this._paused = true;
    }

    public stop(): void {
        this._paused = false;
        this._emitting = false;
        this.clear();
    }

    public restart(): void {
        this.clear();
        this._time = 0;
        this._emitTime = 0;
        this._accumulator = 0;
        this._emitAccumulator = 0;
        this._paused = false;
        this._emitting = true;
    }

    public clear(): void {
        if (this._destroyed) return;
        this._count = 0;
        this._emitAccumulator = 0;
        this.instanceBuffer.setCount(0);
        this._resetBounds();
    }

    public burst(count: number = this._config.burstCount): void {
        if (this._destroyed) return;
        const n = Math.max(0, Math.floor(count));
        if (n <= 0) return;
        this.lastSpawned = 0;
        this.lastOverflow = 0;
        this._spawn(n);
        this._pack();
    }

    public prewarm(seconds: number): void {
        if (this._destroyed || !(seconds > 0)) return;
        const step = this._config.fixedStep > 0 ? this._config.fixedStep : 1 / 60;
        const maxSteps = Math.min(Math.ceil(seconds / step), 600);
        const paused = this._paused;
        const emitting = this._emitting;
        this._paused = false;
        this._emitting = true;
        for (let i = 0; i < maxSteps; i++) this._step(step);
        this._paused = paused;
        this._emitting = emitting;
        this._pack();
    }

    public update(delta: number): void {
        if (this._destroyed) return;

        this.lastSpawned = 0;
        this.lastRemoved = 0;
        this.lastOverflow = 0;

        if (this._paused) return;
        if (!this._emitting && this._count === 0) return;

        let dt = Number.isFinite(delta) && delta > 0 ? delta : 0;
        dt = Math.min(dt, this._config.maxDelta);
        if (dt <= 0) return;

        const step = this._config.fixedStep;
        if (step > 0) {
            this._accumulator += dt;
            let steps = 0;
            while (this._accumulator >= step && steps < this._config.maxSubSteps) {
                this._step(step);
                this._accumulator -= step;
                steps++;
            }
            if (steps >= this._config.maxSubSteps) this._accumulator = 0;
        } else {
            this._step(dt);
        }

        this._pack();
    }

    private _allocate(capacity: number): void {
        this._age = new Float32Array(capacity);
        this._life = new Float32Array(capacity);
        this._positions = new Float32Array(capacity * 3);
        this._velocities = new Float32Array(capacity * 3);
        this._quats = new Float32Array(capacity * 4);
        this._angularVelocities = new Float32Array(capacity * 3);
        this._startScales = new Float32Array(capacity);
        this._endScales = new Float32Array(capacity);
        this._startColors = new Float32Array(capacity * 4);
        this._endColors = new Float32Array(capacity * 4);
        this._matrixData = new Float32Array(capacity * 16);
        this._colorData = new Float32Array(capacity * 4);
    }

    private _reserve(minCapacity: number): void {
        if (minCapacity <= this._capacity) return;
        let next = this._capacity;
        while (next < minCapacity) next *= 2;

        this._age = growFloatArray(this._age, next);
        this._life = growFloatArray(this._life, next);
        this._positions = growFloatArray(this._positions, next * 3);
        this._velocities = growFloatArray(this._velocities, next * 3);
        this._quats = growFloatArray(this._quats, next * 4);
        this._angularVelocities = growFloatArray(this._angularVelocities, next * 3);
        this._startScales = growFloatArray(this._startScales, next);
        this._endScales = growFloatArray(this._endScales, next);
        this._startColors = growFloatArray(this._startColors, next * 4);
        this._endColors = growFloatArray(this._endColors, next * 4);
        this._matrixData = growFloatArray(this._matrixData, next * 16);
        this._colorData = growFloatArray(this._colorData, next * 4);
        this._capacity = next;
        this.instanceBuffer.reserve(next);
    }

    private _prepareDirectionBasis(): void {
        const dir = this._direction;
        const fallbackUp = Math.abs(dir.y) > 0.99 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
        Algebra.Cross(dir, fallbackUp, this._directionRight);
        if (Algebra.LengthSq(this._directionRight) < EPSILON) {
            Algebra.Set3(this._directionRight, 1, 0, 0);
        }
        Algebra.Normalize(this._directionRight, this._directionRight);
        Algebra.Cross(this._directionRight, dir, this._directionUp);
        Algebra.Normalize(this._directionUp, this._directionUp);
    }

    private _resetBounds(): void {
        computeParticleFixedBounds(
            this._config,
            this._boundsSphere,
            this._boundsAabb,
            this._sizeRadiusFactor
        );
    }

    private _step(dt: number): void {
        const cfg = this._config;
        this._time += dt;

        if (this._emitting) {
            this._emitTime += dt;
            if (Number.isFinite(cfg.duration) && cfg.duration >= 0 && this._emitTime >= cfg.duration) {
                if (cfg.looping && cfg.duration > 0) {
                    this._emitTime -= cfg.duration;
                } else {
                    this._emitting = false;
                }
            }
        }

        if (this._emitting && cfg.emissionRate > 0) {
            this._emitAccumulator += cfg.emissionRate * dt;
            const spawn = Math.floor(this._emitAccumulator);
            if (spawn > 0) {
                this._emitAccumulator -= spawn;
                this._spawn(spawn);
            }
        }

        let i = 0;
        while (i < this._count) {
            const age = this._age[i] + dt;
            if (age >= this._life[i]) {
                this._removeAt(i);
                this.lastRemoved++;
                continue;
            }
            this._age[i] = age;

            const p = i * 3;
            const damp = 1 / (1 + cfg.drag * dt);
            const vx = (this._velocities[p] + this._gravity.x * dt) * damp;
            const vy = (this._velocities[p + 1] + this._gravity.y * dt) * damp;
            const vz = (this._velocities[p + 2] + this._gravity.z * dt) * damp;
            this._velocities[p] = vx;
            this._velocities[p + 1] = vy;
            this._velocities[p + 2] = vz;
            this._positions[p] += vx * dt;
            this._positions[p + 1] += vy * dt;
            this._positions[p + 2] += vz * dt;

            this._integrateRotation(i, dt);
            i++;
        }
    }

    /** 四元数积分：q' = normalize(delta(axis=|w|, angle=|w|dt) * q) */
    private _integrateRotation(index: number, dt: number): void {
        const av = index * 3;
        const ax = this._angularVelocities[av];
        const ay = this._angularVelocities[av + 1];
        const az = this._angularVelocities[av + 2];
        const spin = Math.hypot(ax, ay, az);
        if (spin < 1e-6) return;

        Algebra.Set3(this._tmpAxis, ax / spin, ay / spin, az / spin);
        Algebra.AxisAngleToQuat(this._tmpAxis, spin * dt, this._tmpDelta);

        const q = index * 4;
        Algebra.Set4(this._tmpQuat, this._quats[q], this._quats[q + 1], this._quats[q + 2], this._quats[q + 3]);
        Algebra.MultiplyQuat(this._tmpDelta, this._tmpQuat, this._tmpQuat);
        Algebra.Normalize(this._tmpQuat, this._tmpQuat);

        this._quats[q] = this._tmpQuat.x;
        this._quats[q + 1] = this._tmpQuat.y;
        this._quats[q + 2] = this._tmpQuat.z;
        this._quats[q + 3] = this._tmpQuat.w;
    }

    private _spawn(count: number): void {
        const cfg = this._config;
        let spawned = 0;

        for (let n = 0; n < count; n++) {
            if (cfg.maxParticles > 0 && this._count >= cfg.maxParticles) {
                this.lastOverflow += count - n;
                break;
            }
            if (this._count >= this._capacity) this._reserve(this._count + 1);

            const i = this._count++;
            this._age[i] = 0;
            this._life[i] = this._randomRange(cfg.lifetimeMin, cfg.lifetimeMax);

            this._sampleShapePosition(this._tmpPosition);
            const p = i * 3;
            this._positions[p] = this._tmpPosition.x;
            this._positions[p + 1] = this._tmpPosition.y;
            this._positions[p + 2] = this._tmpPosition.z;

            this._randomConeDirection(this._tmpDirection);
            const speed = this._randomRange(cfg.speedMin, cfg.speedMax);
            this._velocities[p] = this._tmpDirection.x * speed;
            this._velocities[p + 1] = this._tmpDirection.y * speed;
            this._velocities[p + 2] = this._tmpDirection.z * speed;

            this._spawnRotation(i, cfg);
            this._spawnScaleAndColor(i, cfg);
            spawned++;
        }

        this.lastSpawned += spawned;
    }

    /** 初始 3D 姿态：随机翻滚或局部 +Y 对齐速度（可带绕速度轴 roll） */
    private _spawnRotation(index: number, cfg: ParticleEmitterConfig): void {
        const aligned = cfg.meshRotationMode === PARTICLE_MESH_ROTATION_MODE.ALIGN_TO_VELOCITY;

        if (aligned) {
            Algebra.UnitVecToQuat(this._upAxis, this._tmpDirection, this._tmpQuat);
            const roll = this._randomRange(cfg.rotationMin, cfg.rotationMax);
            if (Math.abs(roll) > 1e-6) {
                Algebra.AxisAngleToQuat(this._tmpDirection, roll, this._tmpDelta);
                Algebra.MultiplyQuat(this._tmpDelta, this._tmpQuat, this._tmpQuat);
                Algebra.Normalize(this._tmpQuat, this._tmpQuat);
            }
        } else {
            this._randomUnitVector(this._tmpAxis);
            const angle = cfg.rotationMax > cfg.rotationMin
                ? this._randomRange(cfg.rotationMin, cfg.rotationMax)
                : this._random() * Math.PI * 2;
            Algebra.AxisAngleToQuat(this._tmpAxis, angle, this._tmpQuat);
        }

        const q = index * 4;
        this._quats[q] = this._tmpQuat.x;
        this._quats[q + 1] = this._tmpQuat.y;
        this._quats[q + 2] = this._tmpQuat.z;
        this._quats[q + 3] = this._tmpQuat.w;

        const spin = this._randomRange(cfg.angularSpeedMin, cfg.angularSpeedMax);
        const av = index * 3;
        if (spin === 0) {
            this._angularVelocities[av] = 0;
            this._angularVelocities[av + 1] = 0;
            this._angularVelocities[av + 2] = 0;
            return;
        }

        if (aligned) {
            this._angularVelocities[av] = this._tmpDirection.x * spin;
            this._angularVelocities[av + 1] = this._tmpDirection.y * spin;
            this._angularVelocities[av + 2] = this._tmpDirection.z * spin;
            return;
        }

        this._randomUnitVector(this._tmpAxis);
        this._angularVelocities[av] = this._tmpAxis.x * spin;
        this._angularVelocities[av + 1] = this._tmpAxis.y * spin;
        this._angularVelocities[av + 2] = this._tmpAxis.z * spin;
    }

    private _spawnScaleAndColor(index: number, cfg: ParticleEmitterConfig): void {
        const variance = cfg.sizeVariance > 0
            ? 1 + this._randomRange(-cfg.sizeVariance, cfg.sizeVariance)
            : 1;
        this._startScales[index] = Math.max(0, cfg.startSize * variance);
        this._endScales[index] = Math.max(0, cfg.endSize * variance);

        const c = index * 4;
        this._startColors[c] = cfg.startColor.r;
        this._startColors[c + 1] = cfg.startColor.g;
        this._startColors[c + 2] = cfg.startColor.b;
        this._startColors[c + 3] = cfg.startColor.a;
        this._endColors[c] = cfg.endColor.r;
        this._endColors[c + 1] = cfg.endColor.g;
        this._endColors[c + 2] = cfg.endColor.b;
        this._endColors[c + 3] = cfg.endColor.a;
    }

    private _randomRange(min: number, max: number): number {
        if (!(max > min)) return min;
        return min + (max - min) * this._random();
    }

    private _randomUnitVector(out: Vector3): void {
        const z = this._random() * 2 - 1;
        const phi = this._random() * Math.PI * 2;
        const r = Math.sqrt(Math.max(0, 1 - z * z));
        Algebra.Set3(out, r * Math.cos(phi), z, r * Math.sin(phi));
    }

    private _sampleShapePosition(out: Vector3): void {
        const cfg = this._config;

        if (cfg.shape === PARTICLE_EMITTER_SHAPE.SPHERE) {
            const u = this._random() * 2 - 1;
            const phi = this._random() * Math.PI * 2;
            const r = cfg.shapeRadius * Math.cbrt(this._random());
            const s = Math.sqrt(Math.max(0, 1 - u * u));
            Algebra.Set3(out, r * s * Math.cos(phi), r * u, r * s * Math.sin(phi));
            return;
        }

        if (cfg.shape === PARTICLE_EMITTER_SHAPE.BOX) {
            const hx = cfg.shapeSize.x * 0.5;
            const hy = cfg.shapeSize.y * 0.5;
            const hz = cfg.shapeSize.z * 0.5;
            Algebra.Set3(
                out,
                this._randomRange(-hx, hx),
                this._randomRange(-hy, hy),
                this._randomRange(-hz, hz)
            );
            return;
        }

        Algebra.Set3(out, 0, 0, 0);
    }

    private _randomConeDirection(out: Vector3): void {
        const spread = this._config.spread;
        if (spread <= 0) {
            Algebra.Copy(this._direction, out);
            return;
        }

        const cosMax = Math.cos(Math.min(spread, Math.PI));
        const cosTheta = 1 - this._random() * (1 - cosMax);
        const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
        const phi = this._random() * Math.PI * 2;
        const x = Math.cos(phi) * sinTheta;
        const y = Math.sin(phi) * sinTheta;

        out.elements[0] = this._direction.x * cosTheta + this._directionRight.x * x + this._directionUp.x * y;
        out.elements[1] = this._direction.y * cosTheta + this._directionRight.y * x + this._directionUp.y * y;
        out.elements[2] = this._direction.z * cosTheta + this._directionRight.z * x + this._directionUp.z * y;
        Algebra.Normalize(out, out);
    }

    private _removeAt(index: number): void {
        const last = --this._count;
        if (index === last) return;

        this._age[index] = this._age[last];
        this._life[index] = this._life[last];
        this._startScales[index] = this._startScales[last];
        this._endScales[index] = this._endScales[last];

        const p = index * 3;
        const lp = last * 3;
        this._positions[p] = this._positions[lp];
        this._positions[p + 1] = this._positions[lp + 1];
        this._positions[p + 2] = this._positions[lp + 2];
        this._velocities[p] = this._velocities[lp];
        this._velocities[p + 1] = this._velocities[lp + 1];
        this._velocities[p + 2] = this._velocities[lp + 2];
        this._angularVelocities[p] = this._angularVelocities[lp];
        this._angularVelocities[p + 1] = this._angularVelocities[lp + 1];
        this._angularVelocities[p + 2] = this._angularVelocities[lp + 2];

        const q = index * 4;
        const lq = last * 4;
        for (let k = 0; k < 4; k++) this._quats[q + k] = this._quats[lq + k];

        const c = index * 4;
        const lc = last * 4;
        for (let k = 0; k < 4; k++) {
            this._startColors[c + k] = this._startColors[lc + k];
            this._endColors[c + k] = this._endColors[lc + k];
        }
    }

    /** 打包为实例矩阵（mat4）+ 颜色（rgba）并提交到 InstanceBuffer */
    private _pack(): void {
        const cfg = this._config;
        const matrices = this._matrixData;
        const colors = this._colorData;
        const count = this._count;

        for (let i = 0; i < count; i++) {
            const life = this._life[i];
            const t = life > 0 ? Math.min(Math.max(this._age[i] / life, 0), 1) : 1;
            const sizeT = evaluateParticleCurve(cfg.sizeCurve, t);
            const colorT = evaluateParticleCurve(cfg.colorCurve, t);
            const scale = this._startScales[i] + (this._endScales[i] - this._startScales[i]) * sizeT;

            const p = i * 3;
            const q = i * 4;
            Algebra.Set3(this._tmpScale, scale, scale, scale);
            Algebra.Set3(this._tmpPos, this._positions[p], this._positions[p + 1], this._positions[p + 2]);
            Algebra.Set4(this._tmpQuat, this._quats[q], this._quats[q + 1], this._quats[q + 2], this._quats[q + 3]);
            Algebra.ComposeMat44(this._tmpScale, this._tmpQuat, this._tmpPos, this._matrix);
            matrices.set(this._matrix.elements, i * 16);

            const c = i * 4;
            for (let k = 0; k < 4; k++) {
                const start = this._startColors[c + k];
                colors[c + k] = start + (this._endColors[c + k] - start) * colorT;
            }
        }

        if (count > 0) {
            this.instanceBuffer.updateMatrices(matrices.subarray(0, count * 16), 0);
            this.instanceBuffer.updateColors(colors.subarray(0, count * 4), 0);
        }
        this.instanceBuffer.setCount(count);
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        this._count = 0;
        this.instanceBuffer.setCount(0);
        this._allocate(0);
        this._capacity = 0;
        Algebra.Set4(this._boundsSphere, 0, 0, 0, 0);
        Algebra.Set6(this._boundsAabb, 0, 0, 0, 0, 0, 0);
    }
}
