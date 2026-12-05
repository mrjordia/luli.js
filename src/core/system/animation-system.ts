import { AbstractSystem } from './abstract-system';
import { Entity } from '../entity';
import {
    SYSTEM_TYPE,
    SYSTEM_PRIORITY,
    COMPONENT_TYPE,
    MAX_BONES,
    ANIMATION_TRACK_TYPE,
    ANIMATION_BLEND_MODE,
} from '../../constant';
import { ANIMATION_STATS_TYPE } from '../../animation/animation-stats';
import { SkeletonComponent } from '../../animation/skeleton-component';
import { AnimationComponent } from '../../animation/animation-component';
import { AnimationChannelSampler } from '../../animation/animation-sampler';
import { AnimationChannel } from '../../animation/animation-channel';
import { AnimationLayer } from '../../animation/animation-layer';
import { Skeleton } from '../../animation/skeleton';
import { AnimationState } from '../../animation/animation-state';
import { Vector3 } from '../../math/vector3';
import { Quaternion } from '../../math/quaternion';
import { Matrix44 } from '../../math/matrix44';
import * as Algebra from '../../math/algebra';
import { Stats } from '../../util/stats';
import { AnimationScheduler } from '../../animation/animation-scheduler';
import {
    AnimationPoseBuffer,
    ANIMATION_MISSING_CHANNEL_MODE,
    AnimationQuaternionBlend,
} from '../../animation/animation-pose-buffer';

interface AnimationFrameStats {
    entities: number;
    activeStates: number;
    trackLookups: number;
    trackSamples: number;
    layerBlends: number;
    paletteUploads: number;
    paletteUploadBytes: number;
    uploadsWithoutState: number;
}

export class AnimationSystem extends AbstractSystem {
    public readonly type = SYSTEM_TYPE.ANIMATION;
    public readonly priority = SYSTEM_PRIORITY.ANIMATION;

    // 帧内复用临时变量，避免频繁 GC
    private readonly _tmpPos = new Vector3();
    private readonly _tmpRot = new Quaternion();
    private readonly _tmpScale = new Vector3();
    private readonly _tmpRotInv = new Quaternion();
    private readonly _tmpRotDelta = new Quaternion();
    private readonly _tmpMat = new Matrix44();
    /** 当前最终姿态 */
    private readonly _pose = new AnimationPoseBuffer();
    /** 当前层内的混合结果 */
    private readonly _layerPose = new AnimationPoseBuffer();
    // 每帧复用的数组，避免 [...activeStates] / filter / push 造成的分配
    private readonly _activeStateScratch: AnimationState[] = [];
    private readonly _normalStateScratch: AnimationState[] = [];
    private readonly _additiveStateScratch: AnimationState[] = [];
    private readonly _validatedSkeletons = new WeakSet<Skeleton>();
    /** 骨骼通道采样输出（最多 quat 的 4 个分量） */
    private readonly _sampleBuffer = new Float32Array(4);
    /** 当前实体推进结果，供后续骨架求解使用（避免每实体分配对象） */
    private _frameAnyPlaying = false;
    private _frameAnyBonePlaying = false;
    private _frameHasBlendWeight = false;
    /** Phase 0 观测数据：每帧重置，Stats.enabled 时写入 Stats */
    private readonly _frameStats: AnimationFrameStats = {
        entities: 0,
        activeStates: 0,
        trackLookups: 0,
        trackSamples: 0,
        layerBlends: 0,
        paletteUploads: 0,
        paletteUploadBytes: 0,
        uploadsWithoutState: 0,
    };

    constructor() {
        super();
        this.initialize();
    }

    protected initResource(): void {
        // 无全局资源，骨骼缓冲区由 SkeletonComponent 各自管理
    }

    public update(delta: number, entities: Entity[], frameId?: number): void {
        const scheduler = AnimationScheduler.instance;
        if (scheduler.paused) return;
        // 同一 Scene 被多个 Viewport 渲染时，每帧只推进一次
        if (!scheduler.shouldUpdateScene(entities, frameId)) return;

        const effectiveDelta = scheduler.getEffectiveDelta(delta);

        const statsEnabled = Stats.enabled;
        const statsStart = statsEnabled ? performance.now() : 0;
        this._resetFrameStats();

        const traverse = (entity: Entity) => {
            if (!entity.enabled) {
                entity.children.forEach(traverse);
                return;
            }

            const animComp = entity.getComponent<AnimationComponent>(COMPONENT_TYPE.ANIMATION);
            if (animComp?.enabled) {
                // 时间推进与 CrossFade 不依赖 Skeleton：纯 Transform / 自定义属性
                //（Phase 3）以及非骨骼实体也会正常推进时间与事件
                this._advanceAnimation(animComp, effectiveDelta, frameId);

                const skeletonComp = entity.getComponent<SkeletonComponent>(COMPONENT_TYPE.SKELETON);
                if (skeletonComp?.enabled) {
                    this._updateEntityAnimation(skeletonComp, animComp, effectiveDelta);
                }
            }

            entity.children.forEach(traverse);
        };

        entities.forEach(root => traverse(root));

        if (statsEnabled) {
            this._flushFrameStats(performance.now() - statsStart);
        }
    }

    private _resetFrameStats(): void {
        const stats = this._frameStats;
        stats.entities = 0;
        stats.activeStates = 0;
        stats.trackLookups = 0;
        stats.trackSamples = 0;
        stats.layerBlends = 0;
        stats.paletteUploads = 0;
        stats.paletteUploadBytes = 0;
        stats.uploadsWithoutState = 0;
    }

    private _flushFrameStats(updateMs: number): void {
        const stats = this._frameStats;
        // 多 Viewport 共享场景时，各实例的耗时会累加到同一帧
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_UPDATE_MS, updateMs);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_ENTITIES, stats.entities);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_ACTIVE_STATES, stats.activeStates);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_TRACK_LOOKUPS, stats.trackLookups);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_TRACK_SAMPLES, stats.trackSamples);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_LAYER_BLENDS, stats.layerBlends);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_PALETTE_UPLOADS, stats.paletteUploads);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_PALETTE_UPLOAD_BYTES, stats.paletteUploadBytes);
        Stats.frameAccumulate(ANIMATION_STATS_TYPE.ANIMATION_UPLOADS_WITHOUT_STATE, stats.uploadsWithoutState);
    }

    /** 推进单个 AnimationComponent 的时间、过渡与完成状态（与骨架无关） */
    private _advanceAnimation(
        animComp: AnimationComponent,
        delta: number,
        frameId?: number
    ): void {
        this._frameStats.entities++;

        if (!animComp.shouldUpdate(frameId)) {
            animComp.addSkippedDelta(delta);
            return;
        }
        delta += animComp.takeSkippedDelta();

        // 状态机先于时间推进：进入的新状态 Action 本帧即参与混合
        animComp.updateGraph(delta);
        animComp.update(delta);
        const activeCount = animComp.copyActiveStatesTo(this._activeStateScratch);
        const activeStates = this._activeStateScratch;

        let anyPlaying = false;
        let anyBonePlaying = false;
        let hasBlendWeight = false;
        for (let i = 0; i < activeCount; i++) {
            const state = activeStates[i];
            if (state.weight > 0) hasBlendWeight = true;
            if (!state.isActive) continue;
            anyPlaying = true;
            if (state.clip.hasBoneChannels) anyBonePlaying = true;
            state.updateTime(delta);
        }

        animComp.pruneCompletedStates();
        this._frameStats.activeStates += animComp.activeStates.length;

        // 非骨骼属性通道：节点 Transform / morph / 材质 / 自定义 binding
        animComp.applyPropertyChannels();

        this._frameAnyPlaying = anyPlaying;
        this._frameAnyBonePlaying = anyBonePlaying;
        this._frameHasBlendWeight = hasBlendWeight;
    }

    /** 更新单个实体的动画骨骼矩阵 */
    private _updateEntityAnimation(
        skeletonComp: SkeletonComponent,
        animComp: AnimationComponent,
        delta: number
    ): void {
        const skeleton = skeletonComp.skeleton;
        const boneCount = skeleton.getBoneCount();
        const anyPlaying = this._frameAnyPlaying;
        const anyBonePlaying = this._frameAnyBonePlaying;
        const hasBlendWeight = this._frameHasBlendWeight;

        // 时间未推进、无骨骼通道、无过渡且姿态不需要重算时直接早退
        if (
            !animComp.needsEvaluation &&
            !skeletonComp.needUpdate &&
            !animComp.hasPoseModifiers &&
            !(anyBonePlaying && hasBlendWeight && delta > 0) &&
            !(animComp.hasCrossFades && delta > 0)
        ) {
            return;
        }

        if (!this._validatedSkeletons.has(skeleton)) {
            this._validatedSkeletons.add(skeleton);
            skeleton.validateBoneOrder();
        }

        // 3. 确保临时数组容量足够
        this._ensureTempArrays(boneCount);

        // 4. 按层混合所有活跃动画，得到骨骼本地变换
        this._evaluatePose(animComp, skeleton, boneCount);

        // 5. IK/约束：先计算当前世界矩阵，修改姿态后再重算
        if (animComp.hasPoseModifiers) {
            this._computeBoneWorldMatrices(skeleton, boneCount, skeletonComp.boneWorldMatrices);
            animComp.applyPoseModifiers({
                pose: this._pose,
                skeleton,
                boneWorldMatrices: skeletonComp.boneWorldMatrices,
                updateWorldMatrices: () => {
                    this._computeBoneWorldMatrices(
                        skeleton,
                        boneCount,
                        skeletonComp.boneWorldMatrices
                    );
                },
            });
        }
        this._computeBoneWorldMatrices(skeleton, boneCount, skeletonComp.boneWorldMatrices);

        // 6. 生成蒙皮矩阵调色板（世界矩阵 × 逆绑定矩阵）
        this._buildSkinPalette(skeleton, boneCount, skeletonComp.boneWorldMatrices, skeletonComp.skinPalette);

        // 7. 仅在姿态变化时上传，且只写实际骨骼区间
        skeletonComp.uploadPalette();
        skeletonComp.needUpdate = false;
        animComp.clearEvaluationFlag();

        this._frameStats.paletteUploads++;
        this._frameStats.paletteUploadBytes += Math.min(boneCount, MAX_BONES) * 16 * 4;
        if (!anyPlaying) {
            // 停止后为回到 bind pose 而执行的一次性上传
            this._frameStats.uploadsWithoutState++;
        }
    }

    private _ensureTempArrays(boneCount: number): void {
        this._pose.ensureCapacity(boneCount);
        this._layerPose.ensureCapacity(boneCount);
    }

    /** 以绑定姿态为基础，按层混合所有活跃动画，输出到本地变换临时数组 */
    private _evaluatePose(
        animComp: AnimationComponent,
        skeleton: Skeleton,
        boneCount: number
    ): void {
        // 第一遍：按当前权重求解（snapshot 过渡此时来源仍生效）
        this._applyPoseLayers(animComp, skeleton, boneCount);

        // 若存在待捕获的 snapshot，用第一遍姿态冻结，并切换到目标权重
        if (animComp.capturePendingSnapshots(
            this._pose.positions,
            this._pose.rotations,
            this._pose.scales,
            boneCount
        )) {
            // 第二遍：来源已退出、目标权重已生效
            animComp.applyPropertyChannels();
            this._applyPoseLayers(animComp, skeleton, boneCount);
        }

        // snapshot 淡入：从冻结姿态混合到最终层混合结果
        animComp.applyPoseSnapshots(
            this._pose.positions,
            this._pose.rotations,
            this._pose.scales,
            boneCount
        );
        // 非骨骼属性（节点 Transform / morph / 材质 / 自定义）同样从快照混合
        animComp.applyPropertySnapshots();

        // 最终姿态确定后再提取根运动；优先级早于 TransformSystem
        animComp.applyRootMotion(this._pose, skeleton);
    }

    /** bind pose + 层混合，不含 snapshot */
    private _applyPoseLayers(
        animComp: AnimationComponent,
        skeleton: Skeleton,
        boneCount: number
    ): void {
        this._pose.resetToBind(skeleton.bones, boneCount);

        const layers = animComp.layers;
        for (let i = 0; i < layers.length; i++) {
            const layer = layers[i];
            if (layer.weight <= 0) continue;

            const stateCount = animComp.copyStatesByLayer(layer, this._normalStateScratch);
            if (stateCount === 0) continue;
            this._applyLayer(layer, this._normalStateScratch, skeleton, boneCount, animComp);
        }
    }

    /** 应用单个动画层 */
    private _applyLayer(
        layer: AnimationLayer,
        states: ReadonlyArray<AnimationState>,
        skeleton: Skeleton,
        boneCount: number,
        animComp: AnimationComponent
    ): void {
        const normalStates = this._normalStateScratch;
        const additiveStates = this._additiveStateScratch;

        // copyStatesByLayer 的结果已在 normalStates 中，先拆分到 additive，再原地压缩 normal
        additiveStates.length = 0;
        let normalCount = 0;
        const additiveLayer = layer.blendMode === ANIMATION_BLEND_MODE.ADDITIVE;

        for (let i = 0; i < states.length; i++) {
            const state = states[i];
            if (state.weight <= 0) continue;
            if (additiveLayer || state.additive) {
                additiveStates.push(state);
            } else {
                normalStates[normalCount++] = state;
            }
        }
        normalStates.length = normalCount;

        if (normalCount > 0) {
            this._blendNormalStates(layer, normalStates, skeleton, boneCount, animComp);
        }
        for (let i = 0; i < additiveStates.length; i++) {
            this._applyAdditiveState(layer, additiveStates[i], skeleton, boneCount, animComp);
        }
    }

    /** 普通层：层内动画加权平均后，按层权重混合到当前姿态 */
    private _blendNormalStates(
        layer: AnimationLayer,
        states: ReadonlyArray<AnimationState>,
        skeleton: Skeleton,
        boneCount: number,
        animComp: AnimationComponent
    ): void {
        const options = animComp.poseBlendOptions;
        const layerWeight = Math.min(
            Math.max(0.0001, options.maxLayerWeight),
            Math.max(0, layer.weight)
        );
        if (layerWeight <= 0) return;

        const missing = options.missingChannel;

        for (let i = 0; i < boneCount; i++) {
            const bone = skeleton.getBoneByIndex(i)!;
            if (!layer.affectsBone(i, bone.name)) continue;

            let totalWeight = 0;
            let posWeight = 0;
            let rotWeight = 0;
            let scaleWeight = 0;
            let hasPos = false;
            let hasRot = false;
            let hasScale = false;

            for (let s = 0; s < states.length; s++) {
                const state = states[s];
                const w = state.weight;
                if (w <= 0) continue;
                totalWeight += w;

                if (this._sampleBonePositionIfPresent(state, skeleton, i, this._tmpPos)) {
                    this._accumulateVector(
                        this._layerPose.positions[i], this._tmpPos, w, posWeight, hasPos
                    );
                    posWeight += w;
                    hasPos = true;
                } else if (missing === ANIMATION_MISSING_CHANNEL_MODE.BIND) {
                    Algebra.Copy(bone.bindPosition, this._tmpPos);
                    this._accumulateVector(
                        this._layerPose.positions[i], this._tmpPos, w, posWeight, hasPos
                    );
                    posWeight += w;
                    hasPos = true;
                }

                if (this._sampleBoneRotationIfPresent(state, skeleton, i, this._tmpRot)) {
                    this._accumulateQuaternion(
                        this._layerPose.rotations[i],
                        this._tmpRot,
                        w,
                        rotWeight,
                        hasRot,
                        options.quaternionBlend
                    );
                    rotWeight += w;
                    hasRot = true;
                } else if (missing === ANIMATION_MISSING_CHANNEL_MODE.BIND) {
                    Algebra.Copy(bone.bindRotation, this._tmpRot);
                    this._accumulateQuaternion(
                        this._layerPose.rotations[i],
                        this._tmpRot,
                        w,
                        rotWeight,
                        hasRot,
                        options.quaternionBlend
                    );
                    rotWeight += w;
                    hasRot = true;
                }

                if (this._sampleBoneScaleIfPresent(state, skeleton, i, this._tmpScale)) {
                    this._accumulateVector(
                        this._layerPose.scales[i], this._tmpScale, w, scaleWeight, hasScale
                    );
                    scaleWeight += w;
                    hasScale = true;
                } else if (missing === ANIMATION_MISSING_CHANNEL_MODE.BIND) {
                    Algebra.Copy(bone.bindScale, this._tmpScale);
                    this._accumulateVector(
                        this._layerPose.scales[i], this._tmpScale, w, scaleWeight, hasScale
                    );
                    scaleWeight += w;
                    hasScale = true;
                }
            }

            if (totalWeight <= 0) continue;

            const applyAlpha = (weight: number): number => {
                if (weight <= 0) return 0;
                let alpha = layerWeight;
                if (missing === ANIMATION_MISSING_CHANNEL_MODE.BASE) {
                    alpha *= weight / totalWeight;
                }
                return alpha;
            };

            const posAlpha = hasPos ? applyAlpha(posWeight) : 0;
            const rotAlpha = hasRot ? applyAlpha(rotWeight) : 0;
            const scaleAlpha = hasScale ? applyAlpha(scaleWeight) : 0;

            if (posAlpha > 0) {
                Algebra.Lerp(
                    this._pose.positions[i],
                    this._layerPose.positions[i],
                    posAlpha,
                    this._pose.positions[i]
                );
            }
            if (rotAlpha > 0) {
                this._blendQuaternions(
                    this._pose.rotations[i],
                    this._layerPose.rotations[i],
                    rotAlpha,
                    options.quaternionBlend
                );
            }
            if (scaleAlpha > 0) {
                Algebra.Lerp(
                    this._pose.scales[i],
                    this._layerPose.scales[i],
                    scaleAlpha,
                    this._pose.scales[i]
                );
            }

            if (posAlpha > 0 || rotAlpha > 0 || scaleAlpha > 0) {
                this._frameStats.layerBlends++;
            }
        }
    }

    private _accumulateVector(
        accumulator: Vector3,
        value: Vector3,
        weight: number,
        previousWeight: number,
        hasValue: boolean
    ): void {
        if (!hasValue) {
            Algebra.Copy(value, accumulator);
            return;
        }
        const t = weight / (previousWeight + weight);
        Algebra.Lerp(accumulator, value, t, accumulator);
    }

    private _accumulateQuaternion(
        accumulator: Quaternion,
        value: Quaternion,
        weight: number,
        previousWeight: number,
        hasValue: boolean,
        mode: AnimationQuaternionBlend
    ): void {
        if (!hasValue) {
            Algebra.Copy(value, accumulator);
            return;
        }
        const t = weight / (previousWeight + weight);
        this._blendQuaternions(accumulator, value, t, mode);
    }

    /** 四元数混合：nlerp 会做半球对齐；slerp 走最短弧 */
    private _blendQuaternions(
        accumulator: Quaternion,
        value: Quaternion,
        t: number,
        mode: AnimationQuaternionBlend
    ): void {
        if (mode === 'nlerp') {
            const a = accumulator.elements;
            const b = value.elements;
            const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
            const sign = dot < 0 ? -1 : 1;
            for (let c = 0; c < 4; c++) {
                a[c] += (b[c] * sign - a[c]) * t;
            }
            Algebra.Normalize(accumulator, accumulator);
            return;
        }
        Algebra.SlerpQuat(accumulator, value, t, accumulator);
    }

    /** 加法状态：把相对参考姿态的差值叠加到当前姿态（用于表情、微动作） */
    private _applyAdditiveState(
        layer: AnimationLayer,
        state: AnimationState,
        skeleton: Skeleton,
        boneCount: number,
        animComp: AnimationComponent
    ): void {
        const maxLayerWeight = Math.max(0.0001, animComp.poseBlendOptions.maxLayerWeight);
        const weight = Math.min(maxLayerWeight, Math.max(0, state.weight))
            * Math.min(maxLayerWeight, Math.max(0, layer.weight));
        if (weight <= 0) return;

        const reference = animComp.additiveReference;

        for (let i = 0; i < boneCount; i++) {
            const bone = skeleton.getBoneByIndex(i)!;
            if (!layer.affectsBone(i, bone.name)) continue;

            let applied = false;
            const refPos = reference && i < reference.boneCount
                ? reference.positions[i]
                : bone.bindPosition;
            const refRot = reference && i < reference.boneCount
                ? reference.rotations[i]
                : bone.bindRotation;
            const refScale = reference && i < reference.boneCount
                ? reference.scales[i]
                : bone.bindScale;

            if (this._sampleBonePositionIfPresent(state, skeleton, i, this._tmpPos)) {
                const ref = refPos.elements;
                const local = this._pose.positions[i].elements;
                const sample = this._tmpPos.elements;
                local[0] += (sample[0] - ref[0]) * weight;
                local[1] += (sample[1] - ref[1]) * weight;
                local[2] += (sample[2] - ref[2]) * weight;
                applied = true;
            }

            if (this._sampleBoneRotationIfPresent(state, skeleton, i, this._tmpRot)) {
                Algebra.InverseQuat(refRot, this._tmpRotInv);
                Algebra.MultiplyQuat(this._tmpRot, this._tmpRotInv, this._tmpRotDelta);
                Algebra.MultiplyQuat(
                    this._tmpRotDelta,
                    this._pose.rotations[i],
                    this._pose.rotations[i]
                );
                applied = true;
            }

            if (this._sampleBoneScaleIfPresent(state, skeleton, i, this._tmpScale)) {
                const ref = refScale.elements;
                const local = this._pose.scales[i].elements;
                const sample = this._tmpScale.elements;
                for (let c = 0; c < 3; c++) {
                    const ratio = Math.abs(ref[c]) > 1e-9 ? sample[c] / ref[c] : 1;
                    local[c] *= 1 + (ratio - 1) * weight;
                }
                applied = true;
            }

            if (applied) this._frameStats.layerBlends++;
        }
    }

    private _sampleBonePositionIfPresent(
        state: AnimationState,
        skeleton: Skeleton,
        boneIndex: number,
        out: Vector3
    ): boolean {
        const channel = this._findBoneChannel(
            state.clip,
            boneIndex,
            ANIMATION_TRACK_TYPE.TRANSLATION
        );
        if (!channel) return false;
        this._frameStats.trackSamples++;
        AnimationChannelSampler.sample(channel, state.time, this._sampleBuffer, 0);
        out.set(this._sampleBuffer[0], this._sampleBuffer[1], this._sampleBuffer[2]);
        return true;
    }

    private _sampleBoneRotationIfPresent(
        state: AnimationState,
        skeleton: Skeleton,
        boneIndex: number,
        out: Quaternion
    ): boolean {
        const channel = this._findBoneChannel(
            state.clip,
            boneIndex,
            ANIMATION_TRACK_TYPE.ROTATION
        );
        if (!channel) return false;
        this._frameStats.trackSamples++;
        AnimationChannelSampler.sample(channel, state.time, this._sampleBuffer, 0);
        out.set(
            this._sampleBuffer[0],
            this._sampleBuffer[1],
            this._sampleBuffer[2],
            this._sampleBuffer[3]
        );
        return true;
    }

    private _sampleBoneScaleIfPresent(
        state: AnimationState,
        skeleton: Skeleton,
        boneIndex: number,
        out: Vector3
    ): boolean {
        const channel = this._findBoneChannel(
            state.clip,
            boneIndex,
            ANIMATION_TRACK_TYPE.SCALE
        );
        if (!channel) return false;
        this._frameStats.trackSamples++;
        AnimationChannelSampler.sample(channel, state.time, this._sampleBuffer, 0);
        out.set(this._sampleBuffer[0], this._sampleBuffer[1], this._sampleBuffer[2]);
        return true;
    }

    /** 按骨骼层级从根到叶计算世界矩阵 */
    private _computeBoneWorldMatrices(
        skeleton: Skeleton,
        boneCount: number,
        outMatrices: Matrix44[]
    ): void {
        for (let i = 0; i < boneCount; i++) {
            const bone = skeleton.getBoneByIndex(i)!;
            // 组合本地 TRS 矩阵
            Algebra.ComposeMat44(
                this._pose.scales[i],
                this._pose.rotations[i],
                this._pose.positions[i],
                this._tmpMat
            );

            if (bone.parentIndex === -1) {
                // 根骨骼可能位于非关节父节点（如 armature/mesh 节点）之下，
                // 通过 rootParentMatrices 把根骨骼变换到蒙皮网格节点空间。
                const rootParentMatrix = skeleton.rootParentMatrices[i];
                if (rootParentMatrix) {
                    Algebra.MultiplyMat44(rootParentMatrix, this._tmpMat, outMatrices[i]);
                } else {
                    Algebra.Copy(this._tmpMat, outMatrices[i]);
                }
            } else {
                Algebra.MultiplyMat44(outMatrices[bone.parentIndex], this._tmpMat, outMatrices[i]);
            }
        }
    }

    /** 构建蒙皮矩阵调色板并写入 Float32Array */
    private _buildSkinPalette(
        skeleton: Skeleton,
        boneCount: number,
        boneWorldMatrices: Matrix44[],
        outPalette: Float32Array
    ): void {
        // 未使用槽位保持构造时的 identity，避免零矩阵导致越界顶点塌缩
        const count = Math.min(boneCount, MAX_BONES);
        const skinMat = this._tmpMat;

        for (let i = 0; i < count; i++) {
            const bone = skeleton.getBoneByIndex(i)!;
            // skinMatrix = boneWorldMatrix * inverseBindMatrix
            Algebra.MultiplyMat44(boneWorldMatrices[i], bone.inverseBindMatrix, skinMat);
            outPalette.set(skinMat.elements, i * 16);
        }
    }

    /** O(1) 查找骨骼通道 */
    private _findBoneChannel(
        clip: { getBoneChannel(boneIndex: number, type: ANIMATION_TRACK_TYPE): AnimationChannel | null },
        boneIndex: number,
        type: ANIMATION_TRACK_TYPE
    ): AnimationChannel | null {
        this._frameStats.trackLookups++;
        return clip.getBoneChannel(boneIndex, type);
    }

    public destroy(): void {
        this._pose.clear();
        this._layerPose.clear();
        this._activeStateScratch.length = 0;
        this._normalStateScratch.length = 0;
        this._additiveStateScratch.length = 0;
    }
}