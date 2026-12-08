import { AnimationState } from './animation-state';
import { AnimationPoseSnapshot } from './animation-pose-snapshot';
import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';

/** 交叉淡化缓动函数 `(t) => number`。 */
export type CrossFadeEasing = (t: number) => number;

/** 线性缓动 */
export const CROSS_FADE_LINEAR: CrossFadeEasing = (t: number) => t;
/** 平滑缓动（smoothstep） */
export const CROSS_FADE_SMOOTH: CrossFadeEasing = (t: number) => t * t * (3 - 2 * t);

/** 权重淡入，或从当前姿态快照淡入 */
export type TransitionFadeMode = 'weight' | 'snapshot';
/** 目标时间同步：不处理 / 归一化相位 / 直接跳到 marker 时间 */
export type TransitionSyncMode = 'none' | 'phase' | 'marker';
/** 过渡打断策略 */
export type TransitionInterruptMode = 'none' | 'source' | 'target' | 'all';

/**
 * 交叉淡化（cross-fade）过渡选项。
 * @group 动画
 */
export interface CrossFadeOptions {
    /** 起始动画的初始权重，默认取其当前权重（为 0 时使用 1） */
    fromWeight?: number;
    /** 目标动画的最终权重，默认 1 */
    toWeight?: number;
    /** 缓动函数，默认线性 */
    easing?: CrossFadeEasing;
    /** 过渡完成后是否停止起始动画，默认 true */
    stopFromOnComplete?: boolean;
    /** 同步模式，默认 none */
    syncMode?: TransitionSyncMode;
    /** marker 模式下目标动画要跳转到的时间（秒） */
    syncMarker?: number;
    /** 淡入方式，默认 weight */
    fadeMode?: TransitionFadeMode;
    /** 打断策略，默认 none */
    interrupt?: TransitionInterruptMode;
    /** 过渡完成回调 */
    onComplete?: () => void;
}

/**
 * AnimationTransition：两个播放实例之间的过渡。
 *
 * - weight：传统方式，按时间互相调整 from / to 权重；
 * - snapshot：过渡开始时冻结当前最终姿态，目标立即取得完整权重，
 *   再从快照混合到目标姿态，适合从叠加层/IK/程序动画结果淡入。
 */
export class AnimationTransition {
    public readonly from: AnimationState | null;
    public readonly to: AnimationState;
    public readonly duration: number;
    public readonly fromWeight: number;
    public readonly toWeight: number;
    public readonly stopFromOnComplete: boolean;
    public readonly onComplete: (() => void) | null;
    public readonly fadeMode: TransitionFadeMode;
    public readonly syncMode: TransitionSyncMode;
    public readonly syncMarker: number | null;
    public readonly interrupt: TransitionInterruptMode;

    /** 已过渡时间（秒） */
    public elapsed = 0;
    /** 是否已完成或已取消 */
    public isFinished = false;
    /** 是否被取消 */
    public isCanceled = false;
    /** snapshot 模式进度：0 = 快照，1 = 当前目标姿态 */
    public blend = 0;

    /** snapshot 模式下的冻结骨骼姿态 */
    public snapshot: AnimationPoseSnapshot | null = null;
    /** snapshot 模式下的冻结属性值（targetKey -> 分量数组） */
    public propertySnapshot: Map<string, Float32Array> | null = null;
    /** 是否还等待 AnimationSystem 捕获快照 */
    public snapshotPending: boolean;

    private readonly _easing: CrossFadeEasing;
    private _snapshotCaptured = false;

    constructor(
        from: AnimationState | null,
        to: AnimationState,
        duration: number,
        options: CrossFadeOptions = {}
    ) {
        this.from = from;
        this.to = to;
        this.duration = Number.isFinite(duration) ? Math.max(0, duration) : 0;
        const fromWeight = options.fromWeight ?? (from ? (from.weight > 0 ? from.weight : 1) : 0);
        const toWeight = options.toWeight ?? 1;
        this.fromWeight = Number.isFinite(fromWeight) ? fromWeight : 0;
        this.toWeight = Number.isFinite(toWeight) ? toWeight : 1;
        this.stopFromOnComplete = options.stopFromOnComplete ?? true;
        this.onComplete = options.onComplete ?? null;
        this._easing = options.easing ?? CROSS_FADE_LINEAR;

        this.fadeMode = options.fadeMode ?? 'weight';
        this.syncMode = options.syncMode ?? 'none';
        this.syncMarker = options.syncMarker !== undefined && Number.isFinite(options.syncMarker)
            ? options.syncMarker
            : null;
        this.interrupt = options.interrupt ?? 'none';
        this.snapshotPending = this.fadeMode === 'snapshot';
    }

    /** 是否为 snapshot 淡入 */
    public get isSnapshot(): boolean {
        return this.fadeMode === 'snapshot';
    }

    /**
     * 更新过渡进度。
     * weight 模式会修改 from/to 权重；snapshot 模式只推进 blend。
     * @returns 是否已完成
     */
    public update(delta: number): boolean {
        if (this.isFinished) return true;
        if (!Number.isFinite(delta) || delta < 0) return false;

        this.elapsed += delta;
        const t = this.duration <= 0 ? 1 : Math.min(this.elapsed / this.duration, 1);
        const k = Math.max(0, Math.min(1, this._easing(t)));
        this.blend = k;

        if (this.fadeMode === 'weight') {
            if (this.from) {
                this.from.weight = this.fromWeight * (1 - k);
            }
            this.to.weight = this.toWeight * k;
        }

        if (t >= 1) {
            if (this.isSnapshot && this.snapshotPending && this.duration > 0 && this.elapsed >= this.duration) {
                // 没有等到捕获（例如骨骼被移除或单帧跳过整段过渡）：
                // 直接完成，目标权重立即生效
                this.snapshotPending = false;
                this.to.weight = this.toWeight;
                if (this.from) this.from.weight = 0;
                this.isFinished = true;
            } else if (!(this.isSnapshot && this.snapshotPending)) {
                this.isFinished = true;
            }
        }
        return this.isFinished;
    }

    /** 由 AnimationSystem 在计算姿态前捕获当前最终姿态 */
    public captureSnapshot(
        positions: ReadonlyArray<Vector3>,
        rotations: ReadonlyArray<Quaternion>,
        scales: ReadonlyArray<Vector3>,
        boneCount: number
    ): void {
        if (this.fadeMode !== 'snapshot') return;

        if (!this.snapshot || this.snapshot.boneCount !== boneCount) {
            this.snapshot = new AnimationPoseSnapshot(boneCount);
        }
        this.snapshot.capture(positions, rotations, scales, boneCount);
        this.snapshotPending = false;

        // 过渡从“快照姿态”开始计时，避免第一帧就混入目标姿态
        if (!this._snapshotCaptured) {
            this._snapshotCaptured = true;
            this.elapsed = 0;
            this.blend = 0;
        }
    }

    /** 将快照按 blend 混合到当前姿态 */
    public applySnapshot(
        positions: ReadonlyArray<Vector3>,
        rotations: ReadonlyArray<Quaternion>,
        scales: ReadonlyArray<Vector3>,
        boneCount: number,
        quaternionBlend: 'slerp' | 'nlerp' = 'slerp'
    ): void {
        if (this.fadeMode !== 'snapshot' || !this.snapshot) return;
        this.snapshot.applyTo(
            positions,
            rotations,
            scales,
            this.blend,
            boneCount,
            quaternionBlend
        );
    }

    /** 取消过渡，保留当前权重且不触发完成回调 */
    public cancel(): void {
        if (this.isFinished) return;
        this.isFinished = true;
        this.isCanceled = true;
    }
}

/** 过渡选项（等价于 {@link CrossFadeOptions}）。 */
export type TransitionOptions = CrossFadeOptions;
