import { AnimationStateNode, AnimationStateNodeConfig } from './animation-state-node';
import type { AnimationComponent } from './animation-component';

/** 动画图缓动函数 `(t) => number`。 */
export type AnimationGraphEasing = (t: number) => number;
/** 动画过渡条件的比较模式（>、<、== 等）。 */
export type AnimationConditionMode =
    | 'greater'
    | 'greaterEqual'
    | 'less'
    | 'lessEqual'
    | 'equal'
    | 'notEqual'
    | 'true'
    | 'false';

/**
 * 动画过渡条件（参数比较）。
 * @group 动画
 */
export interface AnimationTransitionCondition {
    parameter: string;
    mode: AnimationConditionMode;
    threshold?: number;
}

/**
 * 动画过渡规则配置。
 * @group 动画
 */
export interface AnimationTransitionRuleConfig {
    /** 来源状态名称，'*' 表示任意状态 */
    from: string;
    to: string;
    /** 过渡时长，默认 0.2s */
    duration?: number;
    easing?: AnimationGraphEasing;
    /** 全部条件满足才触发 */
    conditions?: AnimationTransitionCondition[];
    /** 归一化时间下限（0~1），默认 0 */
    exitTime?: number;
    /** 过渡中是否允许被其它规则打断 */
    interrupt?: boolean;
}

/**
 * 动画图参数配置。
 * @group 动画
 */
export interface AnimationGraphParameterConfig {
    type: 'float' | 'bool' | 'trigger';
    value?: number | boolean;
}

/**
 * 动画状态图配置。
 * @group 动画
 */
export interface AnimationGraphConfig {
    initialState?: string;
    states?: AnimationStateNodeConfig[];
    transitions?: AnimationTransitionRuleConfig[];
    parameters?: Record<string, AnimationGraphParameterConfig>;
}

interface AnimationTransitionState {
    from: AnimationStateNode;
    to: AnimationStateNode;
    rule: AnimationTransitionRuleConfig;
    elapsed: number;
    duration: number;
    easing: AnimationGraphEasing;
}

interface AnimationParameterValue {
    type: 'float' | 'bool' | 'trigger';
    value: number | boolean;
}

const DEFAULT_TRANSITION_DURATION = 0.2;

function clamp01(value: number): number {
    return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

/**
 * 动画状态机 + 混合树。
 *
 * - 每个状态对应一个或多个 Action（混合树时多个）；
 * - 过渡期间同时应用 from/to 状态权重；
 * - 参数驱动状态切换；trigger 在每个 update 末尾自动复位；
 * - 1D/2D 混合树每帧重新计算 Action 权重。
 */
export class AnimationGraph {
    private readonly _states = new Map<string, AnimationStateNode>();
    private readonly _transitions: AnimationTransitionRuleConfig[] = [];
    private readonly _parameters = new Map<string, AnimationParameterValue>();
    private _component: AnimationComponent | null = null;
    private _initialState: string | null = null;
    private _current: AnimationStateNode | null = null;
    private _transition: AnimationTransitionState | null = null;

    constructor(config: AnimationGraphConfig = {}) {
        if (config.parameters) {
            for (const [name, parameter] of Object.entries(config.parameters)) {
                this.addParameter(name, parameter);
            }
        }
        for (const state of config.states ?? []) {
            this.addState(state);
        }
        for (const transition of config.transitions ?? []) {
            this.addTransition(transition);
        }
        if (config.initialState) this._initialState = config.initialState;
        if (!this._initialState && this._states.size > 0) {
            this._initialState = this._states.keys().next().value ?? null;
        }
    }

    public addParameter(name: string, config: AnimationGraphParameterConfig): this {
        const type = config.type;
        const fallback = type === 'float' ? 0 : false;
        this._parameters.set(name, {
            type,
            value: config.value ?? fallback,
        });
        return this;
    }

    public addState(config: AnimationStateNodeConfig): this {
        if (this._states.has(config.name)) {
            throw new Error(`[AnimationGraph] 状态 ${config.name} 已存在`);
        }
        const state = new AnimationStateNode(config);
        this._states.set(state.name, state);
        if (!this._initialState) this._initialState = state.name;
        return this;
    }

    public addTransition(config: AnimationTransitionRuleConfig): this {
        this._transitions.push({
            ...config,
            duration: Math.max(0, config.duration ?? DEFAULT_TRANSITION_DURATION),
        });
        return this;
    }

    public setInitialState(name: string): this {
        if (!this._states.has(name)) {
            throw new Error(`[AnimationGraph] 初始状态 ${name} 不存在`);
        }
        this._initialState = name;
        return this;
    }


    public setFloat(name: string, value: number): void {
        const parameter = this._parameters.get(name);
        if (!parameter || parameter.type !== 'float') return;
        parameter.value = Number.isFinite(value) ? value : 0;
    }

    public setBool(name: string, value: boolean): void {
        const parameter = this._parameters.get(name);
        if (!parameter || parameter.type !== 'bool') return;
        parameter.value = !!value;
    }

    public setTrigger(name: string): void {
        const parameter = this._parameters.get(name);
        if (!parameter || parameter.type !== 'trigger') return;
        parameter.value = true;
    }

    public getFloat(name: string): number {
        const parameter = this._parameters.get(name);
        if (!parameter) return 0;
        if (parameter.type === 'bool' || parameter.type === 'trigger') {
            return parameter.value ? 1 : 0;
        }
        return typeof parameter.value === 'number' ? parameter.value : 0;
    }

    public getBool(name: string): boolean {
        const parameter = this._parameters.get(name);
        if (!parameter) return false;
        return !!parameter.value;
    }

    public get currentState(): string | null {
        return this._current?.name ?? null;
    }

    public get targetState(): string | null {
        return this._transition?.to.name ?? null;
    }

    public get isTransitioning(): boolean {
        return this._transition !== null;
    }

    public attach(component: AnimationComponent): void {
        if (this._component === component) return;
        this.detach();
        this._component = component;

        if (this._initialState) {
            const state = this._states.get(this._initialState);
            if (state) {
                this._enterState(state);
            } else {
                console.warn(`[AnimationGraph] 初始状态 ${this._initialState} 不存在`);
            }
        }
    }

    public detach(): void {
        if (this._transition && this._component) {
            this._transition.from.exit(this._component);
            this._transition.to.exit(this._component);
            this._transition = null;
        } else if (this._current && this._component) {
            this._current.exit(this._component);
        }
        this._current = null;
        this._component = null;
    }


    private readonly _readParameter = (name: string): number => this.getFloat(name);

    public update(delta: number): void {
        const component = this._component;
        if (!component || !this._current) return;

        // 过渡中允许被 interrupt 规则打断
        if (this._transition?.rule.interrupt) {
            const next = this._findTransition(this._transition.to);
            if (next) {
                const from = this._transition.to;
                this._completeTransition();
                this._startTransition(next, from);
            }
        }

        if (this._transition) {
            const transition = this._transition;
            transition.elapsed += delta;
            if (
                transition.duration <= 0 ||
                transition.elapsed >= transition.duration
            ) {
                this._completeTransition();
            }
        }

        if (!this._transition) {
            const next = this._findTransition(this._current);
            if (next) {
                this._startTransition(next, this._current);
            }
        }

        this._applyWeights();
        this._resetTriggers();
    }

    private _enterState(state: AnimationStateNode): void {
        if (!this._component) return;
        this._current = state;
        state.enter(this._component);
    }

    private _startTransition(rule: AnimationTransitionRuleConfig, from: AnimationStateNode): boolean {
        if (!this._component) return false;
        const to = this._states.get(rule.to);
        if (!to || to === from) return false;

        to.enter(this._component);
        this._transition = {
            from,
            to,
            rule,
            elapsed: 0,
            duration: Math.max(0, rule.duration ?? DEFAULT_TRANSITION_DURATION),
            easing: rule.easing ?? ((t: number) => t),
        };
        return true;
    }

    private _completeTransition(): void {
        const transition = this._transition;
        if (!transition) return;
        const from = transition.from;
        const to = transition.to;
        this._transition = null;
        this._current = to;
        if (this._component) {
            from.exit(this._component);
        }
    }

    private _applyWeights(): void {
        if (this._transition) {
            const transition = this._transition;
            const t = transition.duration <= 0
                ? 1
                : clamp01(transition.elapsed / transition.duration);
            const eased = clamp01(transition.easing(t));
            transition.from.applyWeights(1 - eased, this._readParameter);
            transition.to.applyWeights(eased, this._readParameter);
        } else if (this._current) {
            this._current.applyWeights(1, this._readParameter);
        }
    }

    private _findTransition(from: AnimationStateNode): AnimationTransitionRuleConfig | null {
        for (const rule of this._transitions) {
            if (rule.from !== '*' && rule.from !== from.name) continue;
            if (rule.to === from.name) continue;
            if (!this._states.has(rule.to)) continue;
            if (rule.exitTime !== undefined && from.getNormalizedTime() < rule.exitTime) {
                continue;
            }
            if (!this._conditionsMatch(rule.conditions)) continue;
            return rule;
        }
        return null;
    }


    private _conditionsMatch(conditions: AnimationTransitionCondition[] | undefined): boolean {
        if (!conditions || conditions.length === 0) return true;

        for (const condition of conditions) {
            const parameter = this._parameters.get(condition.parameter);
            if (!parameter) return false;

            const numeric = typeof parameter.value === 'boolean'
                ? (parameter.value ? 1 : 0)
                : parameter.value;
            const threshold = condition.threshold ?? 0;

            switch (condition.mode) {
                case 'greater':
                    if (!(numeric > threshold)) return false;
                    break;
                case 'greaterEqual':
                    if (!(numeric >= threshold)) return false;
                    break;
                case 'less':
                    if (!(numeric < threshold)) return false;
                    break;
                case 'lessEqual':
                    if (!(numeric <= threshold)) return false;
                    break;
                case 'equal':
                    if (!(numeric === threshold)) return false;
                    break;
                case 'notEqual':
                    if (!(numeric !== threshold)) return false;
                    break;
                case 'true':
                    if (!parameter.value) return false;
                    break;
                case 'false':
                    if (parameter.value) return false;
                    break;
                default:
                    return false;
            }
        }
        return true;
    }

    private _resetTriggers(): void {
        for (const parameter of this._parameters.values()) {
            if (parameter.type === 'trigger') parameter.value = false;
        }
    }

    public getDebugInfo(): {
        currentState: string | null;
        targetState: string | null;
        transitioning: boolean;
        transitionProgress: number;
        parameters: Record<string, number | boolean>;
        weights: Record<string, number>;
    } {
        const parameters: Record<string, number | boolean> = {};
        for (const [name, parameter] of this._parameters) {
            parameters[name] = parameter.value;
        }

        const weights: Record<string, number> = {};
        const collect = (state: AnimationStateNode) => {
            for (const [clip, weight] of state.lastWeights) {
                weights[`${state.name}:${clip.name}`] = weight;
            }
        };

        if (this._transition) {
            collect(this._transition.from);
            collect(this._transition.to);
        } else if (this._current) {
            collect(this._current);
        }

        const transition = this._transition;
        const progress = transition
            ? (transition.duration <= 0
                ? 1
                : clamp01(transition.elapsed / transition.duration))
            : 0;

        return {
            currentState: this._current?.name ?? null,
            targetState: transition?.to.name ?? null,
            transitioning: !!transition,
            transitionProgress: progress,
            parameters,
            weights,
        };
    }

    public getState(name: string): AnimationStateNode | null {
        return this._states.get(name) ?? null;
    }

    public destroy(): void {
        this.detach();
    }
}
