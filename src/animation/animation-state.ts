import { AnimationClip, AnimationKeyframeEvent } from './animation-clip';
import { ANIMATION_EVENT_TYPE, ANIMATION_WRAP } from '../constant';
import { AnimationLayer } from './animation-layer';
import type {
    AnimationEvent,
    AnimationKeyframeListener,
    AnimationStateCallback,
    AnimationStateEventDispatcher
} from './animation-event';

const TIME_EPSILON = 1e-6;
/** 单帧内关键帧事件触发上限，避免长时间挂起后一次触发过多事件 */
const MAX_KEYFRAME_EVENTS_PER_UPDATE = 256;

function wrap(value: number, divisor: number): number {
    return ((value % divisor) + divisor) % divisor;
}

function clamp(value: number, min: number, max: number): number {
    return value < min ? min : value > max ? max : value;
}

/**
 * AnimationState：单个动画的运行时播放状态
 * 管理播放时间、速度、方向、权重、循环模式与事件，对应一个AnimationClip实例
 */
export class AnimationState {
    public clip: AnimationClip;
    /** 所属动画层 */
    public layer: AnimationLayer;
    /** 当前播放时间（折叠到 [0, duration]） */
    public time: number;
    /** 播放速度倍率，可配合 reverse 使用 */
    public speed: number;
    /** 是否倒放 */
    public reverse: boolean;
    /** 混合权重 */
    public weight: number;
    public wrapMode: ANIMATION_WRAP;
    /** 是否处于播放状态 */
    public isActive: boolean;
    /** 是否以加法方式叠加（用于表情、微动作等） */
    public additive: boolean;
    /** 已完成循环次数 */
    public loopCount: number;
    /**
     * ONCE 播放完成后是否保留最后一帧姿态。
     * true：停留末帧并继续参与混合（默认，兼容旧行为）；
     * false：由 AnimationComponent 在完成后移出活跃列表，姿态回落到其他层 / bind。
     */
    public holdLastFrame = true;

    /** 完成回调（ONCE 模式播放到端点时触发） */
    public onComplete: AnimationStateCallback | null = null;
    /** 循环回调（LOOP 每循环一次 / PINGPONG 每完成一趟时触发） */
    public onLoop: AnimationStateCallback | null = null;
    /** 关键帧事件回调 */
    public onKeyframeEvent: AnimationKeyframeListener | null = null;

    /** 未折叠的虚拟播放时间，用于准确处理循环、倒放与关键帧事件 */
    private _rawTime: number;
    private _completed: boolean;
    private _dispatcher: AnimationStateEventDispatcher | null;

    constructor(clip: AnimationClip, layer?: AnimationLayer) {
        this.clip = clip;
        this.layer = layer ?? new AnimationLayer({ name: 'base' });
        this.time = 0;
        this.speed = 1.0;
        this.reverse = false;
        this.weight = 1.0;
        this.wrapMode = clip.wrapMode;
        this.isActive = false;
        this.additive = false;
        this.loopCount = 0;
        this._rawTime = 0;
        this._completed = false;
        this._dispatcher = null;
    }

    /** 是否已完成（仅 ONCE 模式会完成） */
    public get completed(): boolean {
        return this._completed;
    }

    /** 带方向的实际播放速度 */
    public get effectiveSpeed(): number {
        return this.speed * (this.reverse ? -1 : 1);
    }

    /** 由 AnimationComponent 注入统一事件派发器 */
    public setEventDispatcher(dispatcher: AnimationStateEventDispatcher | null): void {
        this._dispatcher = dispatcher;
    }

    /**
     * 开始/恢复播放
     * @param reverse 是否倒放，不传保持当前方向
     */
    public play(reverse?: boolean): void {
        if (reverse !== undefined) {
            this.reverse = reverse;
        }

        const duration = this.clip.duration;
        if (this._completed) {
            // 播放完成后再次播放，从对应方向起点重新开始
            this.setTime(this.reverse ? duration : 0);
        } else if (duration > 0) {
            if (this.reverse && this.time <= 0) {
                this.setTime(duration);
            } else if (!this.reverse && this.time >= duration) {
                this.setTime(0);
            }
        }

        this._completed = false;
        this.isActive = true;
        this._emit(ANIMATION_EVENT_TYPE.START);
        this._fireEventsAtCurrentTime();
    }

    /** 倒放 */
    public playReverse(): void {
        this.play(true);
    }

    /** 正向播放 */
    public playForward(): void {
        this.play(false);
    }

    /** 暂停，保留当前时间与姿态 */
    public pause(): void {
        this.isActive = false;
    }

    /** 停止并重置到起点 */
    public stop(): void {
        this.isActive = false;
        this._completed = false;
        this.loopCount = 0;
        this.setTime(0);
    }

    /** 设置是否倒放 */
    public setReverse(reverse: boolean): void {
        this.reverse = reverse;
    }

    /** 设置播放速度倍率 */
    public setSpeed(speed: number): void {
        if (!Number.isFinite(speed)) {
            console.warn(`[AnimationState] 非法播放速度: ${speed}，已忽略`);
            return;
        }
        this.speed = speed;
    }

    /** 设置混合权重 */
    public setWeight(weight: number): void {
        if (!Number.isFinite(weight)) {
            console.warn(`[AnimationState] 非法权重: ${weight}，已忽略`);
            return;
        }
        this.weight = Math.max(0, weight);
    }

    /** 设置 ONCE 完成后是否保留最后一帧 */
    public setHoldLastFrame(hold: boolean): void {
        this.holdLastFrame = hold;
    }

    /** 设置是否加法叠加 */
    public setAdditive(additive: boolean): void {
        this.additive = additive;
    }

    /** 设置循环模式 */
    public setWrapMode(mode: ANIMATION_WRAP): void {
        if (this.wrapMode === mode) return;
        const currentTime = this.time;
        this.wrapMode = mode;
        this.setTime(currentTime);
    }

    /** 跳转到指定时间（秒），会重置完成标记 */
    public setTime(time: number): void {
        const duration = this.clip.duration;
        const safeInput = Number.isFinite(time) ? time : 0;
        const safeTime = duration > 0 ? clamp(safeInput, 0, duration) : 0;
        this._completed = false;

        switch (this.wrapMode) {
            case ANIMATION_WRAP.ONCE:
                this._rawTime = safeTime;
                this.time = safeTime;
                break;
            case ANIMATION_WRAP.LOOP:
                this._rawTime = duration > 0 ? wrap(safeTime, duration) : 0;
                this.time = this._rawTime;
                break;
            case ANIMATION_WRAP.PINGPONG:
                // 跳转后按正向半程继续播放
                this._rawTime = safeTime;
                this.time = safeTime;
                break;
        }
    }

    /**
     * 更新播放时间
     * @param deltaTime 帧间隔，秒
     */
    public updateTime(deltaTime: number): void {
        if (!this.isActive) return;
        if (!Number.isFinite(deltaTime) || deltaTime === 0) return;

        const duration = this.clip.duration;
        if (duration <= 0) return;

        const speed = this.effectiveSpeed;
        if (!Number.isFinite(speed) || speed === 0) return;

        const prevRaw = this._rawTime;
        const nextRaw = prevRaw + deltaTime * speed;
        if (nextRaw === prevRaw) return;

        switch (this.wrapMode) {
            case ANIMATION_WRAP.ONCE: {
                const clamped = clamp(nextRaw, 0, duration);
                this._rawTime = clamped;
                this.time = clamped;

                this._fireEvents(prevRaw, clamped);

                if (!this._completed && ((speed > 0 && clamped >= duration) || (speed < 0 && clamped <= 0))) {
                    this._completed = true;
                    this.isActive = false;
                    this.onComplete?.(this);
                    this._emit(ANIMATION_EVENT_TYPE.COMPLETE);
                }
                break;
            }
            case ANIMATION_WRAP.LOOP: {
                const loops = Math.floor(nextRaw / duration) - Math.floor(prevRaw / duration);
                this._rawTime = wrap(nextRaw, duration);
                this.time = this._rawTime;

                this._fireEvents(prevRaw, nextRaw);

                if (loops !== 0) {
                    this.loopCount += Math.abs(loops);
                    this.onLoop?.(this);
                    this._emit(ANIMATION_EVENT_TYPE.LOOP);
                }
                break;
            }
            case ANIMATION_WRAP.PINGPONG: {
                const legs = Math.floor(nextRaw / duration) - Math.floor(prevRaw / duration);
                const period = duration * 2;
                this._rawTime = wrap(nextRaw, period);
                this.time = this._foldPingPongTime(this._rawTime, duration);

                this._fireEvents(prevRaw, nextRaw);

                if (legs !== 0) {
                    this.loopCount += Math.abs(legs);
                    this.onLoop?.(this);
                    this._emit(ANIMATION_EVENT_TYPE.LOOP);
                }
                break;
            }
        }
    }

    private _foldPingPongTime(rawTime: number, duration: number): number {
        const period = duration * 2;
        const cycleTime = wrap(rawTime, period);
        return cycleTime > duration ? period - cycleTime : cycleTime;
    }

    /** 触发起点/终点处的关键帧事件（用于 play 从端点开始的情况，避免恢复播放时重复触发） */
    private _fireEventsAtCurrentTime(): void {
        const events = this.clip.events;
        const duration = this.clip.duration;
        if (events.length === 0) return;

        const atStart = this.time <= TIME_EPSILON;
        const atEnd = duration > 0 && this.time >= duration - TIME_EPSILON;
        if (!atStart && !atEnd) return;

        for (let i = 0; i < events.length; i++) {
            if (Math.abs(events[i].time - this.time) <= TIME_EPSILON) {
                this._fireKeyframe(events[i]);
            }
        }
    }

    /**
     * 触发 prevRaw -> nextRaw 区间内越过的关键帧事件
     * 通过“虚拟播放时间”计算事件在循环/乒乓模式下的全部出现位置，倒放同样有效
     */
    private _fireEvents(prevRaw: number, nextRaw: number): void {
        const events = this.clip.events;
        const duration = this.clip.duration;
        if (events.length === 0 || duration <= 0 || prevRaw === nextRaw) return;

        const forward = nextRaw > prevRaw;
        const hits: Array<{ raw: number; event: AnimationKeyframeEvent }> = [];

        for (let i = 0; i < events.length; i++) {
            this._collectEventOccurrences(events[i], prevRaw, nextRaw, duration, hits);
            if (hits.length >= MAX_KEYFRAME_EVENTS_PER_UPDATE) break;
        }

        if (hits.length === 0) return;

        // 按播放时间顺序触发：正放升序，倒放降序
        hits.sort((a, b) => a.raw - b.raw);
        if (!forward) hits.reverse();

        const count = Math.min(hits.length, MAX_KEYFRAME_EVENTS_PER_UPDATE);
        for (let i = 0; i < count; i++) {
            this._fireKeyframe(hits[i].event);
        }
    }

    private _collectEventOccurrences(
        event: AnimationKeyframeEvent,
        prevRaw: number,
        nextRaw: number,
        duration: number,
        hits: Array<{ raw: number; event: AnimationKeyframeEvent }>
    ): void {
        const forward = nextRaw > prevRaw;
        const isHit = (raw: number): boolean => forward
            ? raw > prevRaw && raw <= nextRaw
            : raw < prevRaw && raw >= nextRaw;

        const push = (raw: number): void => {
            if (hits.length >= MAX_KEYFRAME_EVENTS_PER_UPDATE) return;
            if (isHit(raw)) {
                hits.push({ raw, event });
            }
        };

        switch (this.wrapMode) {
            case ANIMATION_WRAP.ONCE:
                push(event.time);
                break;
            case ANIMATION_WRAP.LOOP: {
                const min = Math.min(prevRaw, nextRaw);
                const max = Math.max(prevRaw, nextRaw);
                const kMin = Math.floor(min / duration) - 1;
                const kMax = Math.floor(max / duration) + 1;
                let iterations = 0;
                for (let k = kMin; k <= kMax; k++) {
                    push(event.time + k * duration);
                    if (++iterations >= MAX_KEYFRAME_EVENTS_PER_UPDATE) break;
                    if (hits.length >= MAX_KEYFRAME_EVENTS_PER_UPDATE) break;
                }
                break;
            }
            case ANIMATION_WRAP.PINGPONG: {
                const period = duration * 2;
                const min = Math.min(prevRaw, nextRaw);
                const max = Math.max(prevRaw, nextRaw);
                const kMin = Math.floor(min / period) - 1;
                const kMax = Math.floor(max / period) + 1;
                let iterations = 0;
                for (let k = kMin; k <= kMax; k++) {
                    // 正向半程
                    push(event.time + k * period);
                    // 反向半程（端点 0 / duration 与正向重合，无需重复触发）
                    if (event.time > TIME_EPSILON && event.time < duration - TIME_EPSILON) {
                        push(period - event.time + k * period);
                    }
                    if (++iterations >= MAX_KEYFRAME_EVENTS_PER_UPDATE) break;
                    if (hits.length >= MAX_KEYFRAME_EVENTS_PER_UPDATE) break;
                }
                break;
            }
        }
    }

    private _fireKeyframe(event: AnimationKeyframeEvent): void {
        this.onKeyframeEvent?.(this, event);
        this._emit(ANIMATION_EVENT_TYPE.KEYFRAME, event);
    }

    private _emit(type: ANIMATION_EVENT_TYPE, keyframeEvent: AnimationKeyframeEvent | null = null): void {
        if (!this._dispatcher) return;

        const event: AnimationEvent = {
            type,
            state: this,
            clipName: this.clip.name,
            time: this.time,
            loopCount: this.loopCount,
            keyframeEvent
        };
        this._dispatcher(event);
    }

    /** 释放回调与派发器 */
    public destroy(): void {
        this.isActive = false;
        this._dispatcher = null;
        this.onComplete = null;
        this.onLoop = null;
        this.onKeyframeEvent = null;
    }
}
