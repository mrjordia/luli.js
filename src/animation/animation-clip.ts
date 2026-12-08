import { ANIMATION_TRACK_TYPE, ANIMATION_WRAP } from '../constant';
import { AnimationChannel } from './animation-channel';
import {
    ANIMATION_TARGET_KIND,
    AnimationTarget,
    animationTargetKey,
    animationTrackTypeForProperty,
} from './animation-target';

/**
 * 关键帧事件（在动画指定时间触发）。
 * @group 动画
 */
export interface AnimationKeyframeEvent {
    name: string;
    time: number;
    data?: unknown;
}

const BONE_TRACK_COUNT = 3;

/**
 * AnimationClip：一组通用动画通道 + 关键帧事件。
 *
 * 骨骼通道在 addChannel 时编译为 O(1) 索引表；
 * 非骨骼通道保存在 nonBoneChannels，由 PropertyBinding 驱动。
 */
export class AnimationClip {
    public name: string;
    public duration: number;
    public wrapMode: ANIMATION_WRAP;
    public readonly channels: AnimationChannel[] = [];
    public readonly nonBoneChannels: AnimationChannel[] = [];
    /** 是否包含骨骼 TRS 通道（决定是否需要骨架求解） */
    public hasBoneChannels = false;
    public events: AnimationKeyframeEvent[] = [];

    /** index = boneIndex * 3 + trackType；仅保存骨骼 TRS 通道 */
    private readonly _boneChannels: Array<AnimationChannel | undefined> = [];
    private readonly _channelByTarget = new Map<string, AnimationChannel>();

    constructor(name: string, wrapMode: ANIMATION_WRAP) {
        this.name = name;
        this.wrapMode = wrapMode;
        this.duration = 0;
    }

    /**
     * 添加通道；目标重复时拒绝并返回 false。
     */
    public addChannel(channel: AnimationChannel): boolean {
        const key = animationTargetKey(channel.target);
        if (this._channelByTarget.has(key)) {
            console.warn(`[AnimationClip] ${this.name} 存在重复目标 ${key}，已忽略`);
            return false;
        }

        this._channelByTarget.set(key, channel);
        this.channels.push(channel);

        if (channel.target.kind === ANIMATION_TARGET_KIND.BONE) {
            const trackType = animationTrackTypeForProperty(channel.target.property);
            if (trackType !== null && typeof channel.target.key === 'number') {
                const boneIndex = channel.target.key;
                const slot = boneIndex * BONE_TRACK_COUNT + trackType;
                if (this._boneChannels[slot]) {
                    console.warn(
                        `[AnimationClip] ${this.name} 骨骼 ${boneIndex} 的 ` +
                        `${channel.target.property} 通道重复，已保留先添加的通道`
                    );
                } else {
                    this._boneChannels[slot] = channel;
                    this.hasBoneChannels = true;
                }
            } else {
                this.nonBoneChannels.push(channel);
            }
        } else {
            this.nonBoneChannels.push(channel);
        }

        if (channel.duration > this.duration) {
            this.duration = channel.duration;
        }
        return true;
    }

    /** O(1) 获取骨骼 TRS 通道 */
    public getBoneChannel(
        boneIndex: number,
        trackType: ANIMATION_TRACK_TYPE
    ): AnimationChannel | null {
        return this._boneChannels[boneIndex * BONE_TRACK_COUNT + trackType] ?? null;
    }

    /** 按 target 获取通道 */
    public getChannel(target: AnimationTarget): AnimationChannel | null {
        return this._channelByTarget.get(animationTargetKey(target)) ?? null;
    }

    /** 获取某个 target 的通道列表（同一 target 的 index 不同） */
    public getChannelsByKindAndKey(kind: ANIMATION_TARGET_KIND, key: string | number): AnimationChannel[] {
        return this.channels.filter(
            channel => channel.target.kind === kind && channel.target.key === key
        );
    }

    public addEvent(event: AnimationKeyframeEvent): this;
    public addEvent(name: string, time: number, data?: unknown): this;
    public addEvent(nameOrEvent: string | AnimationKeyframeEvent, time?: number, data?: unknown): this {
        const event: AnimationKeyframeEvent = typeof nameOrEvent === 'string'
            ? { name: nameOrEvent, time: time ?? 0, data }
            : { ...nameOrEvent };

        if (!Number.isFinite(event.time) || event.time < 0) {
            console.warn(
                `[AnimationClip] 事件 ${event.name} 的时间 ${event.time} 非法，已重置为 0`
            );
            event.time = 0;
        }

        this.events.push(event);
        this.events.sort((a, b) => a.time - b.time);
        if (event.time > this.duration) {
            this.duration = event.time;
        }
        return this;
    }

    public removeEvent(name: string): this {
        const before = this.events.length;
        this.events = this.events.filter(event => event.name !== name);
        if (this.events.length !== before) this._recomputeDuration();
        return this;
    }

    public getEventsByName(name: string): AnimationKeyframeEvent[] {
        return this.events.filter(event => event.name === name);
    }

    public clearEvents(): this {
        if (this.events.length === 0) return this;
        this.events.length = 0;
        this._recomputeDuration();
        return this;
    }

    private _recomputeDuration(): void {
        let duration = 0;
        for (let i = 0; i < this.channels.length; i++) {
            if (this.channels[i].duration > duration) {
                duration = this.channels[i].duration;
            }
        }
        if (this.events.length > 0) {
            const eventDuration = this.events[this.events.length - 1].time;
            if (eventDuration > duration) duration = eventDuration;
        }
        this.duration = duration;
    }
}
