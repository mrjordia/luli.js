import { Component, ComponentConfig } from '../core/component';
import { Entity } from '../core/entity';
import {
    COMPONENT_TYPE,
    ANIMATION_WRAP,
    ANIMATION_BLEND_MODE,
    ANIMATION_EVENT_TYPE
} from '../constant';
import { AnimationClip } from './animation-clip';
import { AnimationState } from './animation-state';
import { AnimationAction, AnimationActionConfig } from './animation-action';
import { AnimationLayer, AnimationLayerConfig } from './animation-layer';
import {
    AnimationTransition,
    CrossFadeOptions,
    TransitionInterruptMode,
} from './animation-transition';
import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';
import * as Algebra from '../math/algebra';
import type { Skeleton } from './skeleton';
import {
    DEFAULT_ROOT_MOTION_OPTIONS,
    RootMotionOptions,
} from './root-motion';
import { AnimationBinding, createAnimationBinding } from './animation-binding';
import {
    ANIMATION_TARGET_KIND,
    ANIMATION_VALUE_TYPE,
    AnimationTarget,
    animationTargetKey,
    animationValueIsQuaternion,
} from './animation-target';
import { AnimationChannelSampler } from './animation-sampler';
import type { MorphComponent } from './morph-component';
import type { AnimationGraph } from './animation-graph';
import type {
    AnimationConstraint,
    AnimationIKContext,
    AnimationIKSolver,
} from './animation-ik';
import {
    AnimationPoseBuffer,
    AnimationPoseBlendOptions,
    DEFAULT_ANIMATION_POSE_BLEND_OPTIONS,
    ANIMATION_MISSING_CHANNEL_MODE,
} from './animation-pose-buffer';
import type { AnimationEvent, AnimationEventListener } from './animation-event';

/**
 * 动画播放选项（循环 / 速度 / 淡入等）。
 * @group 动画
 */
export interface PlayOptions {
    /** 播放所在层，可传层名称或层实例；传名称时不存在会自动创建 */
    layer?: string | AnimationLayer;
    /** 是否倒放 */
    reverse?: boolean;
    /** 播放速度倍率 */
    speed?: number;
    /** 混合权重 */
    weight?: number;
    /** 是否以加法方式叠加 */
    additive?: boolean;
    /**
     * ONCE 播放完成后是否保留最后一帧；默认沿用状态当前值（初始 true）。
     * 传 false 时完成后自动移出活跃列表，姿态回落到其他动画 / bind。
     */
    holdLastFrame?: boolean;
}

/** 创建动画层的选项（继承 {@link AnimationLayerConfig}，但不含 `name`）。 */
export type CreateLayerOptions = Omit<AnimationLayerConfig, 'name'>;

/**
 * 动画组件：播放 / 混合 / 过渡动画，并驱动 Transform 与骨骼。
 *
 * @remarks
 * 支持多层动画（{@link AnimationLayerConfig}）、交叉淡化过渡、事件回调与状态图；
 * 由 `AnimationSystem` 每帧推进。
 * @group 动画
 */
export class AnimationComponent extends Component {
    /** 所有 Action，按唯一 id 索引 */
    private _actions = new Map<string, AnimationAction>();
    /** 兼容旧 API：clip.name / 显式 name -> 默认 Action */
    private _states = new Map<string, AnimationAction>();
    private _activeList: AnimationState[] = [];
    private _layers = new Map<string, AnimationLayer>();
    private _transitions: AnimationTransition[] = [];
    private _listeners = new Map<ANIMATION_EVENT_TYPE | '*', Set<AnimationEventListener>>();
    private _graph: AnimationGraph | null = null;
    private readonly _ikSolvers: AnimationIKSolver[] = [];
    private readonly _constraints: AnimationConstraint[] = [];
    /** 更新间隔（帧）；>1 时用于低优先级/LOD 角色节流 */
    private _updateInterval = 1;
    private _skippedDelta = 0;
    /** 非骨骼属性绑定：targetKey -> binding */
    private readonly _bindings = new Map<string, AnimationBinding>();
    /** 属性通道累加器，跨帧复用 */
    private readonly _propertyAccumulators = new Map<string, {
        binding: AnimationBinding;
        values: Float32Array;
        weight: number;
        quaternion: boolean;
    }>();
    private _propertySample = new Float32Array(4);
    private _propertyBase = new Float32Array(4);
    /** 层排序缓存，避免每帧分配新数组 */
    private readonly _layerList: AnimationLayer[] = [];
    /**
     * 是否需要重新求解姿态。
     * 默认 true：实体创建后至少计算一次 bind pose；
     * 无活跃状态且该标记为 false 时，AnimationSystem 会跳过姿态计算与调色板上传。
     */
    private _needsEvaluation = true;
    /** 层混合 / 缺失通道 / 四元数策略 */
    public readonly poseBlendOptions: Required<AnimationPoseBlendOptions> = {
        ...DEFAULT_ANIMATION_POSE_BLEND_OPTIONS,
    };
    /** 加法层参考姿态；null 表示使用骨骼绑定姿态 */
    public additiveReference: AnimationPoseBuffer | null = null;
    /** 根运动配置 */
    public readonly rootMotionOptions: Required<RootMotionOptions> = {
        ...DEFAULT_ROOT_MOTION_OPTIONS,
    };
    /** 最近一帧提取出的根运动位移 */
    public readonly rootMotionDelta = new Vector3();
    private readonly _lastRootPosition = new Vector3();
    private readonly _rootMotionApply = new Vector3();
    private _hasLastRootPosition = false;
    private _rootSkeleton: Skeleton | null = null;
    private _rootBoneIndex = -1;
    /** 基础动作层，所有动画默认位于该层 */
    public readonly baseLayer: AnimationLayer;

    constructor(config: ComponentConfig = {}) {
        super(COMPONENT_TYPE.ANIMATION, config);
        this.baseLayer = new AnimationLayer({ name: 'base', order: 0 });
        this._layers.set(this.baseLayer.name, this.baseLayer);
    }

    /**
     * 添加动画剪辑，返回默认 Action。
     * 与旧 API 兼容：同名 clip 只创建一个默认 Action。
     */
    public addClip(clip: AnimationClip, layerName: string = this.baseLayer.name): AnimationAction {
        const existing = this._states.get(clip.name);
        if (existing) {
            return existing;
        }
        return this.createAction(clip, { name: clip.name, layerName });
    }

    /**
     * 创建一个独立 Action，不要求 clip 名称唯一。
     * 同一 clip 可创建多个 Action（不同层、权重、时间），通过返回的 id 操作。
     */
    public createAction(clip: AnimationClip, options: AnimationActionConfig = {}): AnimationAction {
        const layer = options.layer
            ?? (options.layerName ? this._resolveLayer(options.layerName) : this.baseLayer);
        const action = new AnimationAction(clip, layer, options);
        action.setEventDispatcher(event => this._dispatch(event));

        this._actions.set(action.id, action);
        if (!this._states.has(action.name)) {
            this._states.set(action.name, action);
        } else if (this._states.get(action.name) !== action) {
            console.warn(
                `[AnimationComponent] Action 名称 ${action.name} 已被占用，` +
                `请使用 action.id 或自定义 name`
            );
        }

        this._needsEvaluation = true;
        return action;
    }

    /** 移除 Action（传 id / 旧名称 / Action 实例）并销毁 */
    public removeAction(actionOrName: string | AnimationState): boolean {
        const action = this._resolveAction(actionOrName);
        if (!action || !(action instanceof AnimationAction)) return false;

        this._cancelTransitionsFor(action);
        this._deactivate(action);
        action.destroy();
        this._actions.delete(action.id);

        for (const [key, value] of this._states) {
            if (value === action) this._states.delete(key);
        }

        this._needsEvaluation = true;
        return true;
    }

    /** 兼容旧 API：按名称移除 Action */
    public removeClip(name: string): boolean {
        return this.removeAction(name);
    }

    /**
     * 播放指定动画
     * @returns 对应状态实例，剪辑不存在时返回 null
     */
    public play(
        nameOrAction: string | AnimationState,
        options: PlayOptions = {}
    ): AnimationState | null {
        const state = this._resolveAction(nameOrAction);
        if (!state) return null;

        if (options.layer !== undefined) {
            state.layer = this._resolveLayer(options.layer);
        }
        if (options.additive !== undefined) {
            state.additive = options.additive;
        }
        if (options.speed !== undefined) {
            state.setSpeed(options.speed);
        }
        if (options.weight !== undefined) {
            state.setWeight(options.weight);
        }
        if (options.holdLastFrame !== undefined) {
            state.holdLastFrame = options.holdLastFrame;
        }

        state.play(options.reverse);
        this._activate(state);
        this.resetRootMotion();
        this._needsEvaluation = true;
        return state;
    }

    /** 播放指定 Action（语义与 play 相同，便于表达意图） */
    public playAction(
        action: AnimationAction | string,
        options: PlayOptions = {}
    ): AnimationState | null {
        return this.play(action, options);
    }

    /** 倒放指定动画 */
    public playReverse(name: string | AnimationState): AnimationState | null {
        return this.play(name, { reverse: true });
    }

    /**
     * 以加法方式播放（用于表情、微动作叠加）
     * @param layerName 叠加层名称，默认 additive，不存在会自动创建
     */
    public playAdditive(name: string, layerName: string = 'additive'): AnimationState | null {
        if (!this._layers.has(layerName)) {
            this.createLayer(layerName, {
                blendMode: ANIMATION_BLEND_MODE.ADDITIVE,
                order: 100
            });
        }
        return this.play(name, { layer: layerName, additive: true });
    }

    /** 暂停指定动画 */
    public pause(name: string | AnimationState): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.pause();
        this._needsEvaluation = true;
    }

    /** 停止并重置指定动画 */
    public stop(name: string | AnimationState): void {
        const state = this._resolveAction(name);
        if (!state) return;
        this._cancelTransitionsFor(state);
        this._deactivate(state);
        state.stop();
        this.resetRootMotion();
        this._needsEvaluation = true;
    }

    /** 暂停所有动画 */
    public pauseAll(): void {
        this._activeList.forEach(state => state.pause());
        this._needsEvaluation = true;
    }

    /** 停止所有动画 */
    public stopAll(): void {
        this._transitions.forEach(fade => fade.cancel());
        this._transitions.length = 0;
        this._activeList.forEach(state => state.stop());
        this._activeList.length = 0;
        // 需要再求解一次 bind pose 并上传，之后可安全早退
        this.resetRootMotion();
        this._needsEvaluation = true;
    }

    /** 设置动画混合权重 */
    public setWeight(name: string | AnimationState, weight: number): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.setWeight(weight);
        this._needsEvaluation = true;
    }

    /** 设置播放速度（0.5x / 2x 等） */
    public setSpeed(name: string | AnimationState, speed: number): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.setSpeed(speed);
    }

    /** 设置 ONCE 完成后是否保留最后一帧 */
    public setHoldLastFrame(name: string | AnimationState, hold: boolean): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.setHoldLastFrame(hold);
        this._needsEvaluation = true;
    }

    /** 设置循环模式 */
    public setWrapMode(name: string | AnimationState, mode: ANIMATION_WRAP): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.setWrapMode(mode);
        this._needsEvaluation = true;
    }

    /** 设置倒放 */
    public setReverse(name: string | AnimationState, reverse: boolean): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.setReverse(reverse);
        this._needsEvaluation = true;
    }

    /** 指定时间跳转（秒） */
    public setTime(name: string | AnimationState, time: number): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.setTime(time);
        this._needsEvaluation = true;
    }

    /** 指定时间跳转（setTime 的别名） */
    public seek(name: string | AnimationState, time: number): void {
        this.setTime(name, time);
    }

    /** 兼容旧 API：按名称获取默认 Action */
    public getState(name: string): AnimationAction | null {
        return this._states.get(name) ?? null;
    }

    /** 按 id / 名称获取 Action */
    public getAction(idOrName: string): AnimationAction | null {
        return this._actions.get(idOrName) ?? this._states.get(idOrName) ?? null;
    }

    /** 全部 Action（会分配数组，仅用于调试/编辑） */
    public get actions(): ReadonlyArray<AnimationAction> {
        return Array.from(this._actions.values());
    }

    /** 当前动画状态机 */
    public get graph(): AnimationGraph | null {
        return this._graph;
    }

    /**
     * 挂载动画状态机。挂载时会自动进入 initial state。
     * 旧状态机的 Action 会被停止。
     */
    public setGraph(graph: AnimationGraph | null): void {
        if (this._graph === graph) return;

        const previous = this._graph;
        this._graph = graph;
        previous?.detach();
        graph?.attach(this);
        this._needsEvaluation = true;
    }

    /** 由 AnimationSystem 在推进 Action 时间前调用 */
    public updateGraph(delta: number): void {
        this._graph?.update(delta);
    }

    /** 设置更新间隔（帧）；>1 时跳过若干帧并累计 delta */
    public setUpdateInterval(frames: number): void {
        this._updateInterval = Math.max(1, Math.floor(frames));
        this._skippedDelta = 0;
        this._needsEvaluation = true;
    }

    public get updateInterval(): number {
        return this._updateInterval;
    }

    /** 当前帧是否应该更新；frameId 未提供时始终更新 */
    public shouldUpdate(frameId?: number): boolean {
        if (this._updateInterval <= 1 || frameId === undefined) return true;
        return frameId % this._updateInterval === 0;
    }

    public addSkippedDelta(delta: number): void {
        if (Number.isFinite(delta) && delta > 0) {
            this._skippedDelta += delta;
        }
    }

    public takeSkippedDelta(): number {
        const delta = this._skippedDelta;
        this._skippedDelta = 0;
        return delta;
    }

    public addIKSolver(solver: AnimationIKSolver): this {
        if (!this._ikSolvers.includes(solver)) {
            this._ikSolvers.push(solver);
            this._needsEvaluation = true;
        }
        return this;
    }

    public removeIKSolver(solver: AnimationIKSolver): boolean {
        const index = this._ikSolvers.indexOf(solver);
        if (index < 0) return false;
        this._ikSolvers.splice(index, 1);
        this._needsEvaluation = true;
        return true;
    }

    public addConstraint(constraint: AnimationConstraint): this {
        if (!this._constraints.includes(constraint)) {
            this._constraints.push(constraint);
            this._needsEvaluation = true;
        }
        return this;
    }

    public removeConstraint(constraint: AnimationConstraint): boolean {
        const index = this._constraints.indexOf(constraint);
        if (index < 0) return false;
        this._constraints.splice(index, 1);
        this._needsEvaluation = true;
        return true;
    }

    /** 是否存在 IK/约束；存在时系统每帧都会重新求解姿态 */
    public get hasPoseModifiers(): boolean {
        return this._ikSolvers.length > 0 || this._constraints.length > 0;
    }

    /** 在最终姿态上应用 IK 与约束（由 AnimationSystem 调用） */
    public applyPoseModifiers(context: AnimationIKContext): void {
        if (this._ikSolvers.length > 0) {
            const solvers = this._ikSolvers
                .filter(solver => solver.enabled)
                .sort((a, b) => a.order - b.order);
            for (const solver of solvers) {
                solver.solve(context);
            }
        }

        if (this._constraints.length > 0) {
            const constraints = this._constraints
                .filter(constraint => constraint.enabled)
                .sort((a, b) => a.order - b.order);
            for (const constraint of constraints) {
                constraint.apply(context);
            }
        }
    }

    /**
     * 绑定非骨骼属性。
     * @param get 可选，用于权重不足 1 时与当前值混合
     */
    public bind(
        target: AnimationTarget,
        valueType: ANIMATION_VALUE_TYPE,
        components: number,
        set: (values: Float32Array, components: number) => void,
        get?: (out: Float32Array) => void
    ): AnimationBinding {
        const binding = createAnimationBinding({
            target,
            valueType,
            components,
            set,
            get,
        });
        this._bindings.set(binding.key, binding);
        return binding;
    }

    /** 移除属性绑定 */
    public unbind(targetOrKey: AnimationTarget | string): boolean {
        const key = typeof targetOrKey === 'string'
            ? targetOrKey
            : animationTargetKey(targetOrKey);
        this._propertyAccumulators.delete(key);
        return this._bindings.delete(key);
    }

    public getBinding(target: AnimationTarget): AnimationBinding | null {
        return this._bindings.get(animationTargetKey(target)) ?? null;
    }

    /**
     * 把 glTF 节点绑定到实体 Transform。
     * 同一 AnimationComponent 可绑定多个节点（节点动画不一定在骨骼上）。
     */
    public bindNode(nodeIndex: number, entity: Entity): void {
        const transform = entity.transformComponent;
        const position = new Vector3();
        const rotation = new Quaternion();
        const scale = new Vector3(1, 1, 1);

        this.bind(
            { kind: ANIMATION_TARGET_KIND.NODE, key: nodeIndex, property: 'translation' },
            ANIMATION_VALUE_TYPE.VECTOR3,
            3,
            values => {
                position.set(values[0], values[1], values[2]);
                transform.position = position;
            },
            out => {
                const e = transform.position.elements;
                out[0] = e[0];
                out[1] = e[1];
                out[2] = e[2];
            }
        );

        this.bind(
            { kind: ANIMATION_TARGET_KIND.NODE, key: nodeIndex, property: 'rotation' },
            ANIMATION_VALUE_TYPE.QUATERNION,
            4,
            values => {
                rotation.set(values[0], values[1], values[2], values[3]);
                transform.rotation = rotation;
            },
            out => {
                const e = transform.rotation.elements;
                out[0] = e[0];
                out[1] = e[1];
                out[2] = e[2];
                out[3] = e[3];
            }
        );

        this.bind(
            { kind: ANIMATION_TARGET_KIND.NODE, key: nodeIndex, property: 'scale' },
            ANIMATION_VALUE_TYPE.VECTOR3,
            3,
            values => {
                scale.set(values[0], values[1], values[2]);
                transform.scale = scale;
            },
            out => {
                const e = transform.scale.elements;
                out[0] = e[0];
                out[1] = e[1];
                out[2] = e[2];
            }
        );
    }

    /**
     * 绑定 glTF 节点的 morph weights。
     * 一个节点可能有多个 primitive，每个 primitive 的 target 数量可以不同。
     */
    public bindMorph(
        nodeIndex: number,
        morphComponents: MorphComponent[],
        components?: number
    ): void {
        if (morphComponents.length === 0) return;

        let resolvedComponents = components ?? 0;
        for (const morph of morphComponents) {
            resolvedComponents = Math.max(resolvedComponents, morph.morphTargetCount);
        }
        if (resolvedComponents <= 0) return;
        const componentsCount = resolvedComponents;

        this.bind(
            {
                kind: ANIMATION_TARGET_KIND.MORPH,
                key: nodeIndex,
                property: 'weights',
            },
            ANIMATION_VALUE_TYPE.FLOAT_ARRAY,
            componentsCount,
            values => {
                for (const morph of morphComponents) {
                    morph.setWeights(values);
                    morph.apply();
                }
            },
            out => {
                const source = morphComponents[0].weights;
                const count = Math.min(out.length, source.length);
                for (let i = 0; i < count; i++) out[i] = source[i];
                for (let i = count; i < out.length; i++) out[i] = 0;
            }
        );
    }

    /**
     * 应用非骨骼属性通道（节点 Transform / morph / 材质 / 自定义）。
     * 多个 Action 命中同一目标时按权重累积；权重不足 1 时与 binding.get 的当前值混合。
     */
    public applyPropertyChannels(): void {
        if (this._bindings.size === 0 || this._activeList.length === 0) return;

        for (const accumulator of this._propertyAccumulators.values()) {
            accumulator.weight = 0;
        }

        let applied = false;

        for (let i = 0; i < this._activeList.length; i++) {
            const state = this._activeList[i];
            const weight = state.weight;
            if (!(weight > 0)) continue;

            const channels = state.clip.nonBoneChannels;
            for (let c = 0; c < channels.length; c++) {
                const channel = channels[c];
                const binding = this._bindings.get(animationTargetKey(channel.target));
                if (!binding) continue;

                const components = binding.components;
                if (channel.components !== components) {
                    console.warn(
                        `[AnimationComponent] 通道 ${animationTargetKey(channel.target)} 的 ` +
                        `分量数 ${channel.components} 与绑定 ${components} 不一致`
                    );
                    continue;
                }

                if (this._propertySample.length < components) {
                    this._propertySample = new Float32Array(components);
                }
                AnimationChannelSampler.sample(
                    channel,
                    state.time,
                    this._propertySample,
                    0
                );

                let accumulator = this._propertyAccumulators.get(binding.key);
                if (!accumulator || accumulator.values.length !== components) {
                    accumulator = {
                        binding,
                        values: new Float32Array(components),
                        weight: 0,
                        quaternion: animationValueIsQuaternion(binding.valueType),
                    };
                    this._propertyAccumulators.set(binding.key, accumulator);
                } else {
                    accumulator.binding = binding;
                    accumulator.quaternion = animationValueIsQuaternion(binding.valueType);
                }

                if (accumulator.weight <= 0) {
                    for (let c = 0; c < components; c++) {
                        accumulator.values[c] = this._propertySample[c] * weight;
                    }
                } else if (accumulator.quaternion) {
                    // 四元数加权和：先与当前累积结果做半球对齐
                    let dot = 0;
                    for (let c = 0; c < 4; c++) {
                        dot += accumulator.values[c] * this._propertySample[c];
                    }
                    const sign = dot < 0 ? -1 : 1;
                    for (let c = 0; c < 4; c++) {
                        accumulator.values[c] += this._propertySample[c] * weight * sign;
                    }
                } else {
                    for (let c = 0; c < components; c++) {
                        accumulator.values[c] += this._propertySample[c] * weight;
                    }
                }

                accumulator.weight += weight;
                applied = true;
            }
        }

        if (!applied) return;

        for (const accumulator of this._propertyAccumulators.values()) {
            const total = accumulator.weight;
            if (total <= 0) continue;

            const binding = accumulator.binding;
            const components = binding.components;
            const useBase = total < 1
                && !!binding.get
                && this.poseBlendOptions.missingChannel !== ANIMATION_MISSING_CHANNEL_MODE.SKIP;

            if (accumulator.quaternion) {
                AnimationChannelSampler.normalizeQuaternion(accumulator.values, 0);
                if (useBase) {
                    if (this._propertyBase.length < components) {
                        this._propertyBase = new Float32Array(components);
                    }
                    binding.get!(this._propertyBase);
                    AnimationChannelSampler.blend(
                        this._propertyBase, 0,
                        accumulator.values, 0,
                        total,
                        accumulator.values, 0,
                        components,
                        true
                    );
                }
            } else if (useBase) {
                if (this._propertyBase.length < components) {
                    this._propertyBase = new Float32Array(components);
                }
                binding.get!(this._propertyBase);
                for (let c = 0; c < components; c++) {
                    accumulator.values[c] += this._propertyBase[c] * (1 - total);
                }
            } else if (total !== 1) {
                for (let c = 0; c < components; c++) {
                    accumulator.values[c] /= total;
                }
            }

            binding.set(accumulator.values, components);
            accumulator.weight = 0;
        }
    }

    /** 捕获当前属性值，用于 snapshot 过渡 */
    private _capturePropertySnapshot(): Map<string, Float32Array> | null {
        const snapshot = new Map<string, Float32Array>();

        for (let i = 0; i < this._activeList.length; i++) {
            const state = this._activeList[i];
            if (!(state.weight > 0)) continue;

            const channels = state.clip.nonBoneChannels;
            for (let c = 0; c < channels.length; c++) {
                const key = animationTargetKey(channels[c].target);
                if (snapshot.has(key)) continue;

                const binding = this._bindings.get(key);
                if (!binding?.get) continue;

                const values = new Float32Array(binding.components);
                binding.get(values);
                snapshot.set(key, values);
            }
        }

        return snapshot.size > 0 ? snapshot : null;
    }

    /**
     * 将 snapshot 属性值按过渡进度混合到当前绑定值。
     * 需要 binding.get 才能读回当前值。
     */
    public applyPropertySnapshots(): void {
        for (let i = 0; i < this._transitions.length; i++) {
            const transition = this._transitions[i];
            if (!transition.isSnapshot || !transition.propertySnapshot) continue;

            for (const [key, snapshot] of transition.propertySnapshot) {
                const binding = this._bindings.get(key);
                if (!binding?.get) continue;

                const components = binding.components;
                if (this._propertyBase.length < components) {
                    this._propertyBase = new Float32Array(components);
                }
                binding.get(this._propertyBase);
                AnimationChannelSampler.blend(
                    snapshot, 0,
                    this._propertyBase, 0,
                    transition.blend,
                    this._propertyBase, 0,
                    components,
                    animationValueIsQuaternion(binding.valueType)
                );
                binding.set(this._propertyBase, components);
            }
        }
    }

    /**
     * 两个 Action 之间的过渡。
     * @param fromRef 起始 Action / 名称，可传 null 表示从当前姿态淡入
     * @param toRef 目标 Action / 名称
     * @param duration 过渡时间（秒），<=0 立即切换
     */
    public crossFade(
        fromRef: string | AnimationState | null,
        toRef: string | AnimationState,
        duration: number,
        options: CrossFadeOptions = {}
    ): AnimationTransition | null {
        const to = this._resolveAction(toRef);
        if (!to) return null;

        const from = fromRef === null ? null : this._resolveAction(fromRef);
        if (from === to) return null;

        let fadeMode = options.fadeMode ?? 'weight';
        if (fadeMode === 'snapshot' && !this.entity?.getComponent(COMPONENT_TYPE.SKELETON)) {
            console.warn('[AnimationComponent] 无 Skeleton 组件，snapshot 淡入退化为 weight');
            fadeMode = 'weight';
        }
        // 0 时长本身没有混合过程，直接走 weight 的立即切换路径
        if (duration <= 0) fadeMode = 'weight';

        const interrupt = options.interrupt ?? 'none';
        if (interrupt === 'none') {
            // 保持旧行为：同一来源/目标的旧过渡让位
            this._cancelTransitionsFor(from, to);
        } else {
            this._interruptTransitions(from, to, interrupt);
        }

        const resolvedOptions: CrossFadeOptions = {
            ...options,
            fadeMode,
            interrupt,
            fromWeight: options.fromWeight ?? (from ? (from.weight > 0 ? from.weight : 1) : 0),
            toWeight: options.toWeight ?? 1
        };

        to.play();
        this._activate(to);

        // 时间同步：phase 使用归一化相位，marker 直接跳到指定目标时间
        const syncMode = options.syncMode ?? 'none';
        if (from) {
            if (syncMode === 'phase' && from.clip.duration > 0 && to.clip.duration > 0) {
                to.setTime((from.time / from.clip.duration) * to.clip.duration);
            } else if (syncMode === 'marker') {
                to.setTime(options.syncMarker ?? to.time);
            }
        }

        if (fadeMode === 'snapshot') {
            // 先保持来源姿态；AnimationSystem 会先求值来源并捕获快照，
            // 再切换到目标权重并重新求值。
            if (from) {
                this._activate(from);
                from.weight = resolvedOptions.fromWeight!;
            }
            to.weight = 0;
        } else if (from) {
            this._activate(from);
            from.weight = resolvedOptions.fromWeight!;
            to.weight = 0;
        } else {
            to.weight = 0;
        }

        this.resetRootMotion();
        const fade = new AnimationTransition(from, to, duration, resolvedOptions);

        if (duration <= 0) {
            fade.update(0);
            this._completeCrossFade(fade);
        } else {
            this._transitions.push(fade);
        }
        this._needsEvaluation = true;
        return fade;
    }

    /** 取消指定过渡，保留当前权重且不触发完成回调 */
    public cancelCrossFade(fade: AnimationTransition): void {
        const idx = this._transitions.indexOf(fade);
        if (idx > -1) this._transitions.splice(idx, 1);
        fade.cancel();
        this._needsEvaluation = true;
    }

    /** 是否存在进行中的过渡 */
    public get hasCrossFades(): boolean {
        return this._transitions.length > 0;
    }

    /** 进行中的过渡（系统内部读取） */
    public get transitions(): ReadonlyArray<AnimationTransition> {
        return this._transitions;
    }

    /**
     * 用当前姿态捕获尚未捕获的 snapshot，并切换到目标权重。
     * 返回 true 时调用方需要重新求值一次姿态（来源 → 目标）。
     */
    public capturePendingSnapshots(
        positions: ReadonlyArray<Vector3>,
        rotations: ReadonlyArray<Quaternion>,
        scales: ReadonlyArray<Vector3>,
        boneCount: number
    ): boolean {
        let captured = false;
        let propertySnapshot: Map<string, Float32Array> | null | undefined;

        for (let i = 0; i < this._transitions.length; i++) {
            const transition = this._transitions[i];
            if (!transition.snapshotPending) continue;

            transition.captureSnapshot(positions, rotations, scales, boneCount);
            if (propertySnapshot === undefined) {
                propertySnapshot = this._capturePropertySnapshot();
            }
            transition.propertySnapshot = propertySnapshot;
            captured = true;

            if (transition.from) {
                transition.from.weight = 0;
                transition.from.pause();
                this._deactivate(transition.from);
            }
            transition.to.weight = transition.toWeight;
        }

        if (captured) {
            this._needsEvaluation = true;
        }
        return captured;
    }

    /** 在层混合后应用 snapshot 淡入 */
    public applyPoseSnapshots(
        positions: ReadonlyArray<Vector3>,
        rotations: ReadonlyArray<Quaternion>,
        scales: ReadonlyArray<Vector3>,
        boneCount: number
    ): void {
        for (let i = 0; i < this._transitions.length; i++) {
            const transition = this._transitions[i];
            if (transition.isSnapshot && transition.snapshot) {
                transition.applySnapshot(
                    positions,
                    rotations,
                    scales,
                    boneCount,
                    this.poseBlendOptions.quaternionBlend
                );
            }
        }
    }

    /** 更新过渡进度（由 AnimationSystem 每帧调用） */
    public update(delta: number): void {
        if (this._transitions.length === 0) return;

        for (let i = this._transitions.length - 1; i >= 0; i--) {
            const fade = this._transitions[i];
            if (!fade.update(delta)) continue;
            this._transitions.splice(i, 1);
            this._completeCrossFade(fade);
        }
    }

    /**
     * 创建动画层，名称已存在时合并传入配置并返回已有层。
     * 合并会打印一次警告，避免“隐式创建的层配置被静默忽略”。
     */
    public createLayer(name: string, options: CreateLayerOptions = {}): AnimationLayer {
        const existing = this._layers.get(name);
        if (existing) {
            if (Object.keys(options).length > 0) {
                console.warn(`[AnimationComponent] 层 ${name} 已存在，合并传入配置`);
                if (options.weight !== undefined && Number.isFinite(options.weight)) {
                    existing.weight = Math.max(0, options.weight);
                }
                if (options.blendMode !== undefined) existing.blendMode = options.blendMode;
                if (options.order !== undefined) existing.order = options.order;
                if (options.boneMask !== undefined) existing.setBoneMask(options.boneMask);
                this._needsEvaluation = true;
            }
            return existing;
        }

        const layer = new AnimationLayer({ name, ...options });
        this._layers.set(name, layer);
        this._needsEvaluation = true;
        return layer;
    }

    /** 获取动画层 */
    public getLayer(name: string): AnimationLayer | null {
        return this._layers.get(name) ?? null;
    }

    /** 删除动画层，层内动画回到基础层；基础层不可删除 */
    public removeLayer(name: string): boolean {
        if (name === this.baseLayer.name) return false;
        const layer = this._layers.get(name);
        if (!layer) return false;

        this._states.forEach(state => {
            if (state.layer === layer) state.layer = this.baseLayer;
        });
        this._layers.delete(name);
        this._needsEvaluation = true;
        return true;
    }

    /** 设置动画所在层 */
    public setLayer(name: string | AnimationState, layerName: string): boolean {
        const state = this._resolveAction(name);
        if (!state) return false;
        state.layer = this._resolveLayer(layerName);
        this._needsEvaluation = true;
        return true;
    }

    /** 设置是否以加法方式叠加 */
    public setAdditive(name: string | AnimationState, additive: boolean): void {
        const state = this._resolveAction(name);
        if (!state) return;
        state.setAdditive(additive);
        this._needsEvaluation = true;
    }

    /**
     * 获取全部动画层（按 order 升序）。
     * 返回内部复用数组，调用方不得修改；仅用于遍历。
     */
    public get layers(): ReadonlyArray<AnimationLayer> {
        const list = this._layerList;
        list.length = 0;
        for (const layer of this._layers.values()) {
            list.push(layer);
        }
        list.sort((a, b) =>
            a.order - b.order || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
        );
        return list;
    }

    /** 获取指定层内参与混合的活跃动画（会分配数组，热路径请用 copyStatesByLayer） */
    public getStatesByLayer(layer: AnimationLayer): AnimationState[] {
        const out: AnimationState[] = [];
        this.copyStatesByLayer(layer, out);
        return out;
    }

    /** 获取所有活跃动画状态（系统内部使用） */
    public get activeStates(): ReadonlyArray<AnimationState> {
        return this._activeList;
    }

    /** 是否需要重新求解姿态（无活跃状态时用于早退判断） */
    public get needsEvaluation(): boolean {
        return this._needsEvaluation;
    }

    /** 标记姿态需要重算；用于外部修改骨骼绑定姿态等场景 */
    public markDirty(): void {
        this._needsEvaluation = true;
    }

    /** 设置层混合策略（缺失通道 / 四元数 / 层权重上限） */
    public setPoseBlendOptions(options: AnimationPoseBlendOptions): void {
        if (options.missingChannel !== undefined) {
            if (
                options.missingChannel !== ANIMATION_MISSING_CHANNEL_MODE.BIND &&
                options.missingChannel !== ANIMATION_MISSING_CHANNEL_MODE.SKIP &&
                options.missingChannel !== ANIMATION_MISSING_CHANNEL_MODE.BASE
            ) {
                console.warn(`[AnimationComponent] 非法 missingChannel: ${options.missingChannel}`);
            } else {
                this.poseBlendOptions.missingChannel = options.missingChannel;
            }
        }
        if (options.quaternionBlend !== undefined) {
            if (options.quaternionBlend !== 'slerp' && options.quaternionBlend !== 'nlerp') {
                console.warn(`[AnimationComponent] 非法 quaternionBlend: ${options.quaternionBlend}`);
            } else {
                this.poseBlendOptions.quaternionBlend = options.quaternionBlend;
            }
        }
        if (options.maxLayerWeight !== undefined) {
            if (!Number.isFinite(options.maxLayerWeight) || options.maxLayerWeight <= 0) {
                console.warn(`[AnimationComponent] 非法 maxLayerWeight: ${options.maxLayerWeight}`);
            } else {
                this.poseBlendOptions.maxLayerWeight = options.maxLayerWeight;
            }
        }
        this._needsEvaluation = true;
    }

    /** 设置加法层参考姿态；null 表示绑定姿态 */
    public setAdditiveReference(reference: AnimationPoseBuffer | null): void {
        this.additiveReference = reference;
        this._needsEvaluation = true;
    }

    /** 设置根运动配置 */
    public setRootMotionOptions(options: RootMotionOptions): void {
        if (options.enabled !== undefined) this.rootMotionOptions.enabled = options.enabled;
        if (options.boneName !== undefined) this.rootMotionOptions.boneName = options.boneName;
        if (options.boneIndex !== undefined && Number.isFinite(options.boneIndex)) {
            this.rootMotionOptions.boneIndex = Math.floor(options.boneIndex);
        }
        if (options.applyToEntity !== undefined) {
            this.rootMotionOptions.applyToEntity = options.applyToEntity;
        }
        if (options.stripTranslation !== undefined) {
            this.rootMotionOptions.stripTranslation = options.stripTranslation;
        }
        this.resetRootMotion();
    }

    /** 重置根运动差分，避免播放/切动作时产生跳变 */
    public resetRootMotion(): void {
        this._hasLastRootPosition = false;
        this._rootSkeleton = null;
        this._rootBoneIndex = -1;
        this.rootMotionDelta.set(0, 0, 0);
    }

    /**
     * 从最终姿态提取根骨骼位移。
     * - 默认把 delta 写入实体 Transform；
     * - stripTranslation 时把根骨骼平移还原为 bind，避免重复位移。
     */
    public applyRootMotion(pose: AnimationPoseBuffer, skeleton: Skeleton): void {
        if (!this.rootMotionOptions.enabled) return;

        if (this._rootSkeleton !== skeleton) {
            this._rootSkeleton = skeleton;
            this._rootBoneIndex = -1;
            this._hasLastRootPosition = false;
        }

        if (this._rootBoneIndex < 0) {
            const options = this.rootMotionOptions;
            if (options.boneIndex >= 0 && options.boneIndex < skeleton.getBoneCount()) {
                this._rootBoneIndex = options.boneIndex;
            } else if (options.boneName) {
                this._rootBoneIndex = skeleton.getBoneByName(options.boneName)?.index ?? -1;
            } else {
                this._rootBoneIndex = skeleton.rootBoneIndex;
            }
        }

        const index = this._rootBoneIndex;
        if (index < 0 || index >= pose.boneCount) return;

        const current = pose.positions[index];
        if (!this._hasLastRootPosition) {
            Algebra.Copy(current, this._lastRootPosition);
            this._hasLastRootPosition = true;
        } else {
            const last = this._lastRootPosition;
            this.rootMotionDelta.set(
                current.x - last.x,
                current.y - last.y,
                current.z - last.z
            );

            if (
                this.rootMotionOptions.applyToEntity
                && this.entity
                && !(this.rootMotionDelta.x === 0
                    && this.rootMotionDelta.y === 0
                    && this.rootMotionDelta.z === 0)
            ) {
                const position = this.entity.transformComponent.position;
                this._rootMotionApply.set(
                    position.x + this.rootMotionDelta.x,
                    position.y + this.rootMotionDelta.y,
                    position.z + this.rootMotionDelta.z
                );
                this.entity.transformComponent.position = this._rootMotionApply;
            }

            Algebra.Copy(current, last);
        }

        if (this.rootMotionOptions.stripTranslation) {
            Algebra.Copy(skeleton.getBoneByIndex(index)!.bindPosition, current);
        }
    }

    /** 由 AnimationSystem 在完成本帧求解后调用 */
    public clearEvaluationFlag(): void {
        this._needsEvaluation = false;
    }

    /** 将活跃状态复制到外部数组，避免每帧分配；返回实际数量 */
    public copyActiveStatesTo(out: AnimationState[]): number {
        const list = this._activeList;
        out.length = list.length;
        for (let i = 0; i < list.length; i++) {
            out[i] = list[i];
        }
        return list.length;
    }

    /**
     * 将指定层内参与混合的状态复制到外部数组（weight > 0）。
     * 供 AnimationSystem 复用 scratch 数组，避免每帧 filter 分配。
     */
    public copyStatesByLayer(layer: AnimationLayer, out: AnimationState[]): number {
        out.length = 0;
        const list = this._activeList;
        for (let i = 0; i < list.length; i++) {
            const state = list[i];
            if (state.layer === layer && state.weight > 0) {
                out.push(state);
            }
        }
        return out.length;
    }

    /**
     * 清理已完成且 holdLastFrame=false 的状态。
     * 默认 holdLastFrame=true，完成后保留末帧，保持旧行为。
     */
    public pruneCompletedStates(): void {
        for (let i = this._activeList.length - 1; i >= 0; i--) {
            const state = this._activeList[i];
            if (state.completed && (!state.holdLastFrame || state.weight <= 0)) {
                this._activeList.splice(i, 1);
                this._needsEvaluation = true;
            }
        }
    }

    /**
     * 监听动画事件
     * @param type 事件类型，传 '*' 监听全部事件
     * @returns 取消监听函数
     */
    public addEventListener(type: ANIMATION_EVENT_TYPE | '*', listener: AnimationEventListener): () => void {
        let listeners = this._listeners.get(type);
        if (!listeners) {
            listeners = new Set<AnimationEventListener>();
            this._listeners.set(type, listeners);
        }
        listeners.add(listener);
        return () => this.removeEventListener(type, listener);
    }

    public removeEventListener(type: ANIMATION_EVENT_TYPE | '*', listener: AnimationEventListener): void {
        const listeners = this._listeners.get(type);
        if (!listeners) return;
        listeners.delete(listener);
        if (listeners.size === 0) {
            this._listeners.delete(type);
        }
    }

    /** 监听动画完成事件 */
    public onComplete(listener: AnimationEventListener): () => void {
        return this.addEventListener(ANIMATION_EVENT_TYPE.COMPLETE, listener);
    }

    /** 监听动画循环事件 */
    public onLoop(listener: AnimationEventListener): () => void {
        return this.addEventListener(ANIMATION_EVENT_TYPE.LOOP, listener);
    }

    /** 监听关键帧事件 */
    public onKeyframeEvent(listener: AnimationEventListener): () => void {
        return this.addEventListener(ANIMATION_EVENT_TYPE.KEYFRAME, listener);
    }

    /** 释放组件内部状态 */
    public destroy(): void {
        this._graph?.detach();
        this._graph = null;
        this._ikSolvers.length = 0;
        this._constraints.length = 0;
        this._transitions.forEach(fade => fade.cancel());
        this._transitions.length = 0;
        this._actions.forEach(action => action.destroy());
        this._actions.clear();
        this._states.clear();
        this._activeList.length = 0;
        this._listeners.clear();
        this._layerList.length = 0;
        this._bindings.clear();
        this._propertyAccumulators.clear();
        this.resetRootMotion();
        this._needsEvaluation = false;
    }

    private _activate(state: AnimationState): void {
        if (!this._activeList.includes(state)) {
            this._activeList.push(state);
        }
    }

    private _deactivate(state: AnimationState): void {
        const idx = this._activeList.indexOf(state);
        if (idx > -1) {
            this._activeList.splice(idx, 1);
        }
    }

    private _resolveLayer(layer: string | AnimationLayer): AnimationLayer {
        if (typeof layer !== 'string') return layer;
        return this._layers.get(layer) ?? this.createLayer(layer);
    }

    /** 按 id / 旧名称 / 实例解析 Action */
    private _resolveAction(actionOrName: string | AnimationState): AnimationState | null {
        if (typeof actionOrName !== 'string') return actionOrName;
        return this._actions.get(actionOrName) ?? this._states.get(actionOrName) ?? null;
    }

    private _completeCrossFade(fade: AnimationTransition): void {
        if (fade.isCanceled) return;
        if (fade.stopFromOnComplete && fade.from) {
            fade.from.pause();
            this._deactivate(fade.from);
            this._needsEvaluation = true;
        }
        fade.onComplete?.();
    }

    /** 取消与指定动画相关的所有过渡 */
    private _cancelTransitionsFor(...states: Array<AnimationState | null>): void {
        for (let i = this._transitions.length - 1; i >= 0; i--) {
            const fade = this._transitions[i];
            const related = states.some(state => state !== null && (fade.from === state || fade.to === state));
            if (related) {
                this._transitions.splice(i, 1);
                fade.cancel();
            }
        }
    }

    /** 按打断策略取消过渡 */
    private _interruptTransitions(
        from: AnimationState | null,
        to: AnimationState,
        mode: TransitionInterruptMode
    ): void {
        if (mode === 'none') return;

        for (let i = this._transitions.length - 1; i >= 0; i--) {
            const fade = this._transitions[i];
            const match = mode === 'all'
                || (mode === 'source' && fade.from === from)
                || (mode === 'target' && fade.to === to);
            if (match) {
                this._transitions.splice(i, 1);
                fade.cancel();
                this._needsEvaluation = true;
            }
        }
    }

    private _dispatch(event: AnimationEvent): void {
        const listeners = this._listeners.get(event.type);
        if (listeners) {
            [...listeners].forEach(listener => listener(event));
        }
        const all = this._listeners.get('*');
        if (all) {
            [...all].forEach(listener => listener(event));
        }
    }
}
