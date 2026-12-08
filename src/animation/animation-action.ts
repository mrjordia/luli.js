import { AnimationClip } from './animation-clip';
import { AnimationLayer } from './animation-layer';
import { AnimationState } from './animation-state';
import { UUIDGenerator } from '../util/uuid';

/**
 * 动画动作配置。
 * @group 动画
 */
export interface AnimationActionConfig {
    /** 用户可读名称，默认取 clip.name；不要求唯一 */
    name?: string;
    /** 所属层实例 */
    layer?: AnimationLayer;
    /** 所属层名称；层不存在时由 AnimationComponent 自动创建 */
    layerName?: string;
    weight?: number;
    speed?: number;
    additive?: boolean;
    holdLastFrame?: boolean;
}

/**
 * AnimationAction：一个独立的播放实例。
 *
 * 与 AnimationState 的区别：
 * - 拥有唯一 id，不再以 clip.name 作为注册键；
 * - 同一个 AnimationClip 可以创建多个 Action，分别放在不同层、权重、时间；
 * - 仍然复用 AnimationState 的时间推进、循环、事件与完成逻辑。
 */
export class AnimationAction extends AnimationState {
    public readonly id: string;
    public readonly name: string;

    constructor(clip: AnimationClip, layer?: AnimationLayer, config: AnimationActionConfig = {}) {
        super(clip, layer);
        this.id = UUIDGenerator.generate();
        this.name = config.name ?? clip.name;

        if (config.weight !== undefined) this.setWeight(config.weight);
        if (config.speed !== undefined) this.setSpeed(config.speed);
        if (config.additive !== undefined) this.setAdditive(config.additive);
        if (config.holdLastFrame !== undefined) this.setHoldLastFrame(config.holdLastFrame);
    }
}
