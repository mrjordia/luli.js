import * as Algebra from '../math/algebra';
import { EPSILON } from '../math/algebra';
import { Aabb } from '../math/aabb';
import { Color4 } from '../math/color4';
import { Sphere } from '../math/sphere';
import { Vector3 } from '../math/vector3';

/** 发射器形状（P1：点 / 球 / 盒；锥形与环形留待后续） */
export enum PARTICLE_EMITTER_SHAPE {
    POINT = 'point',
    SPHERE = 'sphere',
    BOX = 'box',
}

/**
 * 粒子尺寸模式。
 *  - WORLD：世界单位直径，不随距离缩小；
 *  - PERSPECTIVE：按到相机的距离衰减（与 Points 的透视模式一致）。
 */
export enum PARTICLE_SIZE_MODE {
    WORLD = 'world',
    PERSPECTIVE = 'perspective',
}

/**
 * 模拟空间。
 *  - LOCAL：粒子在发射器本地空间积分，实体移动时已有粒子跟着走；
 *  - WORLD：按发射时实体的世界矩阵生成，之后粒子留在世界空间（拖尾/火焰残留）。
 */
export enum PARTICLE_SIMULATION_SPACE {
    LOCAL = 'local',
    WORLD = 'world',
}

/** 网格粒子朝向模式（仅 CPU/GPU 网格粒子后端使用） */
export enum PARTICLE_MESH_ROTATION_MODE {
    /** 随机初始 3D 姿态 + 随机轴翻滚 */
    RANDOM_3D = 'random-3d',
    /** 初始局部 +Y 对齐速度方向，并绕速度轴自旋 */
    ALIGN_TO_VELOCITY = 'align-velocity',
}

/** 包围体策略 */
export enum PARTICLE_BOUNDS_MODE {
    /** 保守固定包围体：形状范围 + 最大位移 + 最大尺寸，每帧 O(1) */
    FIXED = 'fixed',
    /** 按存活粒子实时聚合，每帧 O(n)，更紧凑 */
    ADAPTIVE = 'adaptive',
}

/** 生命周期曲线（颜色 / 尺寸） */
export enum PARTICLE_CURVE {
    LINEAR = 0,
    EASE_IN = 1,
    EASE_OUT = 2,
}

/** 图集配置：每颗粒子取一帧；`fps > 0` 时按寿命循环播放帧动画 */
export interface ParticleAtlasConfig {
    columns: number;
    rows: number;
    frameStart: number;
    frameEnd: number;
    /** true：生成时随机取一帧作为静态贴图；false：从 frameStart 开始 */
    randomStartFrame: boolean;
    /** 帧动画速度；0 表示静态帧（不播放） */
    fps: number;
}

/** 粒子发射器配置（发射率 / 生命周期 / 速度 / 颜色等）。 */
export interface ParticleEmitterConfig {
    name: string;
    /** 初始实例容量（按 2 倍自动增长；实际上限受 maxParticles 约束） */
    capacity: number;
    /** 存活粒子硬上限；0 表示不限制 */
    maxParticles: number;
    /** 随机种子：相同种子 + 相同时间步序列 => 完全可复现 */
    seed: number;
    autoPlay: boolean;
    looping: boolean;
    /** 发射持续时间（秒）；Infinity 表示无限 */
    duration: number;
    /** 每秒发射数量 */
    emissionRate: number;
    /** burst() 的默认数量 */
    burstCount: number;
    /** 启动前预模拟秒数，可让火焰/烟雾一开始就处于稳定状态 */
    prewarm: number;
    /** 固定步长（秒）；<= 0 表示按帧 delta 变化步长 */
    fixedStep: number;
    /** 单帧最多推进的子步数 */
    maxSubSteps: number;
    /** 单帧允许的最大 delta（秒），防止切回标签页时粒子爆炸 */
    maxDelta: number;
    shape: PARTICLE_EMITTER_SHAPE;
    shapeRadius: number;
    shapeSize: Vector3;
    /** 速度主方向（会做锥形扰动） */
    direction: Vector3;
    /** 方向扰动半角（弧度） */
    spread: number;
    /** 模拟空间（LOCAL / WORLD），决定粒子是否跟随发射器 */
    simulationSpace: PARTICLE_SIMULATION_SPACE;
    /** 网格粒子朝向模式（billboard 后端忽略） */
    meshRotationMode: PARTICLE_MESH_ROTATION_MODE;
    /** 初始旋转区间（弧度） */
    rotationMin: number;
    rotationMax: number;
    /** 角速度区间（弧度/秒） */
    angularSpeedMin: number;
    angularSpeedMax: number;
    speedMin: number;
    speedMax: number;
    lifetimeMin: number;
    lifetimeMax: number;
    startSize: number;
    endSize: number;
    /** 尺寸随机浮动比例（0 表示所有粒子同尺寸） */
    sizeVariance: number;
    sizeCurve: PARTICLE_CURVE;
    colorCurve: PARTICLE_CURVE;
    startColor: Color4;
    endColor: Color4;
    gravity: Vector3;
    /** 线性阻力系数（1/s），0 表示无阻力 */
    drag: number;
    atlas: ParticleAtlasConfig | null;
    boundsMode: PARTICLE_BOUNDS_MODE;
}

/** 默认粒子缓冲容量。 */
export const DEFAULT_PARTICLE_CAPACITY = 512;
/** 默认最大粒子数。 */
export const DEFAULT_PARTICLE_MAX_PARTICLES = 10000;

/** 解析为完整配置（向量/颜色均做深拷贝，避免共享默认值被调用方改写） */
export function resolveParticleEmitterConfig(
    config: Partial<ParticleEmitterConfig> = {}
): ParticleEmitterConfig {
    const direction = new Vector3(
        config.direction?.x ?? 0,
        config.direction?.y ?? 1,
        config.direction?.z ?? 0
    );
    if (Algebra.LengthSq(direction) < EPSILON) {
        Algebra.Set3(direction, 0, 1, 0);
    }
    Algebra.Normalize(direction, direction);

    const shapeSize = new Vector3(
        config.shapeSize?.x ?? 1,
        config.shapeSize?.y ?? 1,
        config.shapeSize?.z ?? 1
    );
    const gravity = new Vector3(
        config.gravity?.x ?? 0,
        config.gravity?.y ?? -9.8,
        config.gravity?.z ?? 0
    );

    const startColor = new Color4();
    Algebra.Copy(config.startColor ?? new Color4(1, 1, 1, 1), startColor);
    const endColor = new Color4();
    Algebra.Copy(config.endColor ?? new Color4(1, 1, 1, 0), endColor);

    const maxParticles = Math.max(0, Math.floor(config.maxParticles ?? DEFAULT_PARTICLE_MAX_PARTICLES));
    const capacity = Math.max(1, Math.floor(config.capacity ?? DEFAULT_PARTICLE_CAPACITY));

    return {
        name: config.name ?? 'ParticleEmitter',
        capacity: maxParticles > 0 ? Math.min(capacity, maxParticles) : capacity,
        maxParticles,
        seed: (config.seed ?? 1) >>> 0,
        autoPlay: config.autoPlay ?? true,
        looping: config.looping ?? true,
        duration: config.duration ?? Infinity,
        emissionRate: Math.max(0, config.emissionRate ?? 20),
        burstCount: Math.max(0, Math.floor(config.burstCount ?? 16)),
        prewarm: Math.max(0, config.prewarm ?? 0),
        fixedStep: config.fixedStep ?? 1 / 60,
        maxSubSteps: Math.max(1, Math.floor(config.maxSubSteps ?? 4)),
        maxDelta: Math.max(0, config.maxDelta ?? 0.1),
        shape: config.shape ?? PARTICLE_EMITTER_SHAPE.POINT,
        shapeRadius: Math.max(0, config.shapeRadius ?? 0.5),
        shapeSize,
        direction,
        spread: Math.max(0, config.spread ?? 0.35),
        simulationSpace: config.simulationSpace ?? PARTICLE_SIMULATION_SPACE.LOCAL,
        meshRotationMode: config.meshRotationMode ?? PARTICLE_MESH_ROTATION_MODE.RANDOM_3D,
        rotationMin: config.rotationMin ?? 0,
        rotationMax: config.rotationMax ?? 0,
        angularSpeedMin: config.angularSpeedMin ?? 0,
        angularSpeedMax: config.angularSpeedMax ?? 0,
        speedMin: Math.max(0, config.speedMin ?? 1),
        speedMax: Math.max(0, config.speedMax ?? 2),
        lifetimeMin: Math.max(0, config.lifetimeMin ?? 1),
        lifetimeMax: Math.max(0, config.lifetimeMax ?? 2),
        startSize: Math.max(0, config.startSize ?? 0.2),
        endSize: Math.max(0, config.endSize ?? 0),
        sizeVariance: Math.max(0, config.sizeVariance ?? 0.25),
        sizeCurve: config.sizeCurve ?? PARTICLE_CURVE.LINEAR,
        colorCurve: config.colorCurve ?? PARTICLE_CURVE.LINEAR,
        startColor,
        endColor,
        gravity,
        drag: Math.max(0, config.drag ?? 0),
        atlas: resolveAtlas(config.atlas),
        boundsMode: config.boundsMode ?? PARTICLE_BOUNDS_MODE.FIXED,
    };
}

function resolveAtlas(atlas: ParticleAtlasConfig | null | undefined): ParticleAtlasConfig | null {
    if (!atlas) return null;
    const columns = Math.max(1, Math.floor(atlas.columns ?? 1));
    const rows = Math.max(1, Math.floor(atlas.rows ?? 1));
    const frameCount = columns * rows;
    const frameStart = Math.max(0, Math.min(frameCount - 1, Math.floor(atlas.frameStart ?? 0)));
    const frameEnd = Math.max(frameStart, Math.min(frameCount - 1, Math.floor(atlas.frameEnd ?? frameCount - 1)));
    return {
        columns,
        rows,
        frameStart,
        frameEnd,
        randomStartFrame: atlas.randomStartFrame ?? true,
        fps: Math.max(0, atlas.fps ?? 0),
    };
}

/** 生命周期曲线求值，输入自动夹取到 [0, 1] */
export function evaluateParticleCurve(curve: PARTICLE_CURVE, t: number): number {
    const clamped = Math.min(Math.max(t, 0), 1);
    switch (curve) {
        case PARTICLE_CURVE.EASE_IN:
            return clamped * clamped;
        case PARTICLE_CURVE.EASE_OUT: {
            const inverse = 1 - clamped;
            return 1 - inverse * inverse;
        }
        default:
            return clamped;
    }
}

/**
 * 计算保守固定包围体（FIXED 模式）。
 * CPU 与 GPU 后端共用，保证两条路径的剔除范围一致。
 *
 * 公式：形状范围 + 最大速度×最大寿命 + 最大尺寸，并按重力方向扩张。
 */
export function computeParticleFixedBounds(
    config: ParticleEmitterConfig,
    outSphere: Sphere,
    outAabb: Aabb,
    /** 尺寸到半径的换算：billboard 用 0.5（直径为尺寸），网格粒子传几何体包围球半径 */
    sizeRadiusFactor: number = 0.5
): void {
    const life = Math.max(0, config.lifetimeMax);
    const travel = Math.max(0, config.speedMax) * life;
    const sizePad = Math.max(config.startSize, config.endSize)
        * (1 + Math.max(0, config.sizeVariance)) * Math.max(0, sizeRadiusFactor);

    let ex = 0, ey = 0, ez = 0;
    if (config.shape === PARTICLE_EMITTER_SHAPE.SPHERE) {
        ex = ey = ez = config.shapeRadius;
    } else if (config.shape === PARTICLE_EMITTER_SHAPE.BOX) {
        ex = config.shapeSize.x * 0.5;
        ey = config.shapeSize.y * 0.5;
        ez = config.shapeSize.z * 0.5;
    }

    const pad = travel + sizePad;
    let minX = -ex - pad, maxX = ex + pad;
    let minY = -ey - pad, maxY = ey + pad;
    let minZ = -ez - pad, maxZ = ez + pad;

    const halfTimeSq = 0.5 * life * life;
    if (config.gravity.x !== 0) {
        const d = Math.abs(config.gravity.x) * halfTimeSq;
        if (config.gravity.x < 0) minX -= d; else maxX += d;
    }
    if (config.gravity.y !== 0) {
        const d = Math.abs(config.gravity.y) * halfTimeSq;
        if (config.gravity.y < 0) minY -= d; else maxY += d;
    }
    if (config.gravity.z !== 0) {
        const d = Math.abs(config.gravity.z) * halfTimeSq;
        if (config.gravity.z < 0) minZ -= d; else maxZ += d;
    }

    Algebra.Set6(outAabb, minX, minY, minZ, maxX, maxY, maxZ);
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    Algebra.Set4(outSphere, cx, cy, cz, Math.hypot(maxX - cx, maxY - cy, maxZ - cz));
}
