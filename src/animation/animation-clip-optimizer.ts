import { ANIMATION_INTERPOLATE } from '../constant';
import { AnimationChannel, createAnimationChannel } from './animation-channel';
import { AnimationClip } from './animation-clip';
import { AnimationChannelSampler } from './animation-sampler';
import { animationValueIsQuaternion } from './animation-target';

/** 四元数误差评估复用缓冲，避免逐关键帧分配 */
const QUATERNION_SCRATCH = new Float32Array(4);

/**
 * 关键帧精简（reduce）选项。
 * @group 动画
 */
export interface ReduceKeyframesOptions {
    /** 允许的最大误差；位置/缩放为分量误差，四元数为弧度 */
    tolerance?: number;
    /** 是否保留事件，默认 true */
    keepEvents?: boolean;
    /** 新 clip 名称后缀，默认 _reduced */
    nameSuffix?: string;
}

/**
 * 动画烘焙选项（按固定步长采样关键帧）。
 * @group 动画
 */
export interface BakeAnimationOptions {
    /** 采样帧率，默认 30 */
    fps?: number;
    /** 新 clip 名称后缀，默认 _baked */
    nameSuffix?: string;
}

function copyChannel(
    channel: AnimationChannel,
    times: Float32Array,
    values: Float32Array,
    interpolation: ANIMATION_INTERPOLATE = ANIMATION_INTERPOLATE.LINEAR,
    inTangents: Float32Array | null = null,
    outTangents: Float32Array | null = null
): AnimationChannel {
    return createAnimationChannel({
        target: { ...channel.target },
        valueType: channel.valueType,
        interpolation,
        times,
        values,
        components: channel.components,
        inTangents,
        outTangents,
    });
}

function maxChannelError(
    channel: AnimationChannel,
    a: number,
    b: number,
    key: number
): number {
    const comps = channel.components;
    const values = channel.values;
    const ta = channel.times[a];
    const tb = channel.times[b];
    const span = tb - ta;
    const t = span <= 1e-12 ? 0 : (channel.times[key] - ta) / span;

    if (animationValueIsQuaternion(channel.valueType) && comps === 4) {
        const baseA = a * comps;
        const baseB = b * comps;
        const baseK = key * comps;
        // 与 AnimationChannelSampler.sample 保持一致：按最短弧球面插值评估误差，
        // 避免 q / -q 关键帧被误判成 180° 偏差而保留冗余关键帧。
        AnimationChannelSampler.blend(
            values, baseA,
            values, baseB,
            t,
            QUATERNION_SCRATCH, 0,
            4,
            true
        );

        const dot = Math.abs(
            QUATERNION_SCRATCH[0] * values[baseK]
            + QUATERNION_SCRATCH[1] * values[baseK + 1]
            + QUATERNION_SCRATCH[2] * values[baseK + 2]
            + QUATERNION_SCRATCH[3] * values[baseK + 3]
        );
        return 2 * Math.acos(Math.min(1, dot));
    }

    let error = 0;
    const baseA = a * comps;
    const baseB = b * comps;
    const baseK = key * comps;
    for (let c = 0; c < comps; c++) {
        const interpolated = values[baseA + c] + (values[baseB + c] - values[baseA + c]) * t;
        error = Math.max(error, Math.abs(interpolated - values[baseK + c]));
    }
    return error;
}

/**
 * 动画剪辑工具：关键帧精简与固定帧率烘焙。
 *
 * 精简只处理 LINEAR 通道；CUBICSPLINE 保留全部关键帧，STEP 保留跳变语义。
 */
export class AnimationClipOptimizer {
    /**
     * 用 Douglas-Peucker 风格的贪心误差判断移除冗余关键帧。
     * 返回新的 AnimationClip，不修改输入。
     */
    public static reduceKeyframes(
        clip: AnimationClip,
        options: ReduceKeyframesOptions = {}
    ): AnimationClip {
        const tolerance = Math.max(0, options.tolerance ?? 1e-4);
        const result = new AnimationClip(
            `${clip.name}${options.nameSuffix ?? '_reduced'}`,
            clip.wrapMode
        );

        for (const channel of clip.channels) {
            if (channel.interpolation !== ANIMATION_INTERPOLATE.LINEAR) {
                result.addChannel(copyChannel(
                    channel,
                    channel.times.slice(),
                    channel.values.slice(),
                    channel.interpolation,
                    channel.inTangents ? channel.inTangents.slice() : null,
                    channel.outTangents ? channel.outTangents.slice() : null
                ));
                continue;
            }

            const count = channel.times.length;
            const comps = channel.components;
            if (count <= 2) {
                result.addChannel(copyChannel(
                    channel,
                    channel.times.slice(),
                    channel.values.slice()
                ));
                continue;
            }

            const keep: number[] = [0];
            let start = 0;
            while (start < count - 1) {
                let end = start + 1;
                for (let candidate = start + 2; candidate < count; candidate++) {
                    let valid = true;
                    for (let key = start + 1; key < candidate; key++) {
                        if (maxChannelError(channel, start, candidate, key) > tolerance) {
                            valid = false;
                            break;
                        }
                    }
                    if (!valid) break;
                    end = candidate;
                }
                keep.push(end);
                start = end;
            }

            const times = new Float32Array(keep.length);
            const values = new Float32Array(keep.length * comps);
            for (let i = 0; i < keep.length; i++) {
                const key = keep[i];
                times[i] = channel.times[key];
                const src = key * comps;
                const dst = i * comps;
                for (let c = 0; c < comps; c++) {
                    values[dst + c] = channel.values[src + c];
                }
            }

            result.addChannel(copyChannel(channel, times, values));
        }

        if (options.keepEvents !== false) {
            for (const event of clip.events) {
                result.addEvent({ ...event });
            }
        }
        return result;
    }


    /** 以固定帧率采样全部通道，生成 LINEAR 烘焙剪辑 */
    public static bakeClip(
        clip: AnimationClip,
        options: BakeAnimationOptions = {}
    ): AnimationClip {
        const fps = Math.max(1, options.fps ?? 30);
        const result = new AnimationClip(
            `${clip.name}${options.nameSuffix ?? '_baked'}`,
            clip.wrapMode
        );

        for (const channel of clip.channels) {
            const duration = channel.duration;
            const frameCount = Math.max(1, Math.ceil(duration * fps));
            const steps = frameCount + 1;
            const components = channel.components;
            const times = new Float32Array(steps);
            const values = new Float32Array(steps * components);
            const sample = new Float32Array(components);

            for (let i = 0; i < steps; i++) {
                const time = Math.min(duration, i / fps);
                times[i] = time;
                AnimationChannelSampler.sample(channel, time, sample, 0);
                values.set(sample, i * components);
            }

            result.addChannel(copyChannel(channel, times, values));
        }

        for (const event of clip.events) {
            result.addEvent({ ...event });
        }
        return result;
    }
}
