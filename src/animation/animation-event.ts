import { ANIMATION_EVENT_TYPE } from '../constant';
import type { AnimationKeyframeEvent } from './animation-clip';
import type { AnimationState } from './animation-state';

/**
 * 动画事件，由 AnimationComponent 统一派发
 * 通过 addEventListener 可监听开始、完成、循环、关键帧事件
 */
export interface AnimationEvent {
    type: ANIMATION_EVENT_TYPE;
    /** 触发事件的动画状态 */
    state: AnimationState;
    /** 所属剪辑名称 */
    clipName: string;
    /** 当前播放时间（秒） */
    time: number;
    /** 已完成的循环次数 */
    loopCount: number;
    /** 关键帧事件数据，仅 type 为 KEYFRAME 时存在 */
    keyframeEvent: AnimationKeyframeEvent | null;
}

/** 动画事件监听函数。 */
export type AnimationEventListener = (event: AnimationEvent) => void;

/** 由 AnimationComponent 注入到 AnimationState 的事件派发器 */
export type AnimationStateEventDispatcher = (event: AnimationEvent) => void;

/** 状态级回调 */
export type AnimationStateCallback = (state: AnimationState) => void;

/** 关键帧事件回调 */
export type AnimationKeyframeListener = (state: AnimationState, event: AnimationKeyframeEvent) => void;
