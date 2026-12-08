import { ANIMATION_WRAP } from '../constant';
import { AnimationBlendTree, AnimationBlendTreeParameterReader } from './animation-blend-tree';
import { AnimationClip } from './animation-clip';
import type { AnimationAction } from './animation-action';
import type { AnimationComponent } from './animation-component';

/**
 * 动画状态节点配置。
 * @group 动画
 */
export interface AnimationStateNodeConfig {
    name: string;
    /** 单剪辑状态；与 blendTree 二选一 */
    clip?: AnimationClip;
    /** 混合树状态 */
    blendTree?: AnimationBlendTree;
    /** 所在动画层，默认 base */
    layerName?: string;
    speed?: number;
    /** 是否循环，默认 true */
    loop?: boolean;
    additive?: boolean;
    /** ONCE 完成后是否保留末帧，默认 true */
    holdLastFrame?: boolean;
}

/**
 * 动画图中的状态节点：负责创建/播放自身 clip 对应的 Action，
 * 并按混合树输出设置每个 Action 的权重。
 */
export class AnimationStateNode {
    public readonly name: string;
    public readonly config: Readonly<AnimationStateNodeConfig>;
    public readonly blendTree: AnimationBlendTree | null;
    public readonly clip: AnimationClip | null;

    private readonly _actions = new Map<AnimationClip, AnimationAction>();
    private readonly _weights = new Map<AnimationClip, number>();
    private readonly _lastWeights = new Map<AnimationClip, number>();
    private _component: AnimationComponent | null = null;

    constructor(config: AnimationStateNodeConfig) {
        this.name = config.name;
        this.config = config;
        this.blendTree = config.blendTree ?? null;
        this.clip = config.clip ?? null;
    }

    public getClips(): AnimationClip[] {
        if (this.blendTree) return this.blendTree.getClips();
        return this.clip ? [this.clip] : [];
    }

    public get actions(): ReadonlyMap<AnimationClip, AnimationAction> {
        return this._actions;
    }

    public get lastWeights(): ReadonlyMap<AnimationClip, number> {
        return this._lastWeights;
    }

    public ensureActions(component: AnimationComponent): void {
        if (this._component !== component) {
            this._actions.clear();
            this._component = component;
        }

        for (const clip of this.getClips()) {
            if (this._actions.has(clip)) continue;
            const action = component.createAction(clip, {
                name: `graph:${this.name}:${clip.name}`,
                layerName: this.config.layerName,
                speed: this.config.speed ?? 1,
                additive: this.config.additive ?? false,
                holdLastFrame: this.config.holdLastFrame ?? true,
            });
            action.setWrapMode(
                this.config.loop === false ? ANIMATION_WRAP.ONCE : ANIMATION_WRAP.LOOP
            );
            this._actions.set(clip, action);
        }
    }

    public enter(component: AnimationComponent): void {
        this.ensureActions(component);
        for (const action of this._actions.values()) {
            component.playAction(action, {
                speed: this.config.speed ?? 1,
                weight: 0,
                additive: this.config.additive ?? false,
            });
        }
    }

    public exit(component: AnimationComponent): void {
        for (const action of this._actions.values()) {
            component.stop(action);
        }
    }

    /**
     * 应用本状态的权重。
     * @param stateWeight 状态在状态机中的总权重
     */
    public applyWeights(
        stateWeight: number,
        read: AnimationBlendTreeParameterReader
    ): void {
        this._weights.clear();
        this._lastWeights.clear();

        if (this.blendTree) {
            this.blendTree.evaluate(read, this._weights);
        } else if (this.clip) {
            this._weights.set(this.clip, 1);
        }

        for (const [clip, weight] of this._weights) {
            const action = this._actions.get(clip);
            if (!action) continue;
            const finalWeight = weight * stateWeight;
            action.setWeight(finalWeight);
            this._lastWeights.set(clip, finalWeight);
        }
    }

    /** 用于 exitTime 判断；取第一个 Action 的归一化时间 */
    public getNormalizedTime(): number {
        for (const action of this._actions.values()) {
            const duration = action.clip.duration;
            if (duration <= 0) return 0;
            return Math.max(0, Math.min(1, action.time / duration));
        }
        return 0;
    }

    public getWeightSum(): number {
        let sum = 0;
        for (const weight of this._lastWeights.values()) sum += weight;
        return sum;
    }
}
