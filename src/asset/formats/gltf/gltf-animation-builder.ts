import { AnimationClip } from '../../../animation/animation-clip';
import { AnimationChannel, createAnimationChannel } from '../../../animation/animation-channel';
import {
    ANIMATION_TARGET_KIND,
    ANIMATION_VALUE_TYPE,
    AnimationTarget,
} from '../../../animation/animation-target';
import { ANIMATION_INTERPOLATE, ANIMATION_WRAP } from '../../../constant';
import { GltfAccessorReader } from './gltf-accessor';
import { GltfSkeletonBuildResult } from './gltf-skeleton-builder';
import {
    GLTF_ACCESSOR_TYPE,
    GLTF_INTERPOLATION,
    GltfAnimation,
    GltfAnimationPath,
    GltfRoot,
} from './gltf-types';

/** glTF 动画构建选项。 */
export interface GltfAnimationBuildOptions {
    /** 默认循环模式，默认 ANIMATION_WRAP.LOOP */
    defaultWrapMode?: ANIMATION_WRAP;
}

/** glTF 动画构建结果。 */
export interface GltfAnimationBuildResult {
    clip: AnimationClip;
    animationIndex: number;
    /** -1 表示没有 skin 的节点动画剪辑 */
    skinIndex: number;
    channelCount: number;
}

interface ChannelData {
    node: number;
    path: GltfAnimationPath;
    interpolation: ANIMATION_INTERPOLATE;
    components: number;
    cubic: boolean;
    times: number[];
    /** 按 times 升序排列后的原关键帧索引 */
    order: number[];
    values: Float32Array;
    valueType: ANIMATION_VALUE_TYPE;
    targetKind: ANIMATION_TARGET_KIND;
}

function fail(message: string): never {
    throw new Error(`[GltfAnimationBuilder] ${message}`);
}

/**
 * glTF animation -> AnimationClip 构建器。
 *
 * 一个 glTF animation 可能同时驱动多个 skin 的关节，
 * 因此按 (animation, skin) 生成 clip 变体；轨道中的 boneIndex
 * 使用对应 skin 的 nodeToBone 映射。
 */
export class GltfAnimationBuilder {
    private readonly _json: GltfRoot;
    private readonly _reader: GltfAccessorReader;
    private readonly _defaultOptions: GltfAnimationBuildOptions;
    private readonly _usedNames = new Set<string>();

    constructor(
        json: GltfRoot,
        buffers: ArrayBuffer[],
        options: GltfAnimationBuildOptions = {},
        reader?: GltfAccessorReader
    ) {
        this._json = json;
        this._defaultOptions = options;
        this._reader = reader ?? new GltfAccessorReader(json, buffers);
    }

    public get reader(): GltfAccessorReader {
        return this._reader;
    }

    /** 构建单个 animation 的所有 skin 变体 */
    public build(
        animationIndex: number,
        skeletonResults: GltfSkeletonBuildResult[],
        options: GltfAnimationBuildOptions = {}
    ): GltfAnimationBuildResult[] {
        const animation = this._json.animations?.[animationIndex];
        if (!animation) fail(`animations[${animationIndex}] 不存在`);

        const merged = { ...this._defaultOptions, ...options };
        const wrapMode = merged.defaultWrapMode ?? ANIMATION_WRAP.LOOP;
        const animationName = animation.name?.trim() || `animation_${animationIndex}`;
        const multiSkin = skeletonResults.length > 1;
        const channelData = this._readChannels(animation, animationIndex);
        const results: GltfAnimationBuildResult[] = [];

        if (channelData.length === 0) {
            this._warn(`animation[${animationIndex}] 没有可解析的通道，跳过`);
            return results;
        }

        // 没有 skin：生成一个只包含节点 / morph 通道的剪辑
        if (skeletonResults.length === 0) {
            const clip = new AnimationClip(animationName, wrapMode);
            let channelCount = 0;
            for (const data of channelData) {
                const target = this._targetFor(data);
                const channel = this._createChannel(data, target);
                if (channel && clip.addChannel(channel)) channelCount++;
            }
            if (channelCount > 0) {
                results.push({
                    clip,
                    animationIndex,
                    skinIndex: -1,
                    channelCount,
                });
            } else {
                this._warn(`animation[${animationIndex}] 没有可用的节点动画通道，跳过`);
            }
            return results;
        }

        const jointNodes = new Set<number>();
        for (const skeletonResult of skeletonResults) {
            for (const nodeIndex of skeletonResult.nodeToBone.keys()) {
                jointNodes.add(nodeIndex);
            }
        }

        for (const skeletonResult of skeletonResults) {
            const clipName = this._uniqueName(
                multiSkin
                    ? `${animationName}@${this._skinLabel(skeletonResult.skinIndex)}`
                    : animationName
            );
            const clip = new AnimationClip(clipName, wrapMode);
            let channelCount = 0;

            for (const data of channelData) {
                const boneIndex = skeletonResult.nodeToBone.get(data.node);
                const isBone = boneIndex !== undefined && data.path !== 'weights';
                if (!isBone && data.path !== 'weights' && jointNodes.has(data.node)) {
                    // 其它 skin 的关节节点：不要作为普通节点重复驱动
                    continue;
                }

                const target = isBone
                    ? {
                        kind: ANIMATION_TARGET_KIND.BONE,
                        key: boneIndex!,
                        property: data.path,
                    }
                    : this._targetFor(data);

                const channel = this._createChannel(data, target);
                if (channel && clip.addChannel(channel)) channelCount++;
            }

            if (channelCount > 0) {
                results.push({
                    clip,
                    animationIndex,
                    skinIndex: skeletonResult.skinIndex,
                    channelCount,
                });
            }
        }

        if (results.length === 0) {
            this._warn(`animation[${animationIndex}] 没有可用通道，跳过`);
        }
        return results;
    }

    private _targetFor(data: ChannelData): AnimationTarget {
        return {
            kind: data.path === 'weights'
                ? ANIMATION_TARGET_KIND.MORPH
                : ANIMATION_TARGET_KIND.NODE,
            key: data.node,
            property: data.path,
        };
    }

    /** 构建全部 animation；会重置本实例内部 clip 名称去重表 */
    public buildAll(
        skeletonResults: GltfSkeletonBuildResult[],
        options: GltfAnimationBuildOptions = {}
    ): GltfAnimationBuildResult[] {
        this._usedNames.clear();
        const animations = this._json.animations ?? [];
        const results: GltfAnimationBuildResult[] = [];

        for (let i = 0; i < animations.length; i++) {
            try {
                results.push(...this.build(i, skeletonResults, options));
            } catch (error) {
                this._warn(`构建 animation[${i}] 失败: ${(error as Error).message}`);
            }
        }
        return results;
    }

    private _readChannels(
        animation: GltfAnimation,
        animationIndex: number
    ): ChannelData[] {
        const result: ChannelData[] = [];

        for (const channel of animation.channels ?? []) {
            const data = this._readChannel(animation, animationIndex, channel);
            if (data) result.push(data);
        }

        return result;
    }

    private _readChannel(
        animation: GltfAnimation,
        animationIndex: number,
        channel: GltfAnimation['channels'][number]
    ): ChannelData | null {
        const target = channel.target;
        if (!target || target.node === undefined) {
            this._warn(`animation[${animationIndex}] channel 缺少 target.node，已跳过`);
            return null;
        }

        const path = target.path;
        if (path !== 'translation' && path !== 'rotation' && path !== 'scale' && path !== 'weights') {
            return null;
        }

        const sampler = animation.samplers?.[channel.sampler];
        if (!sampler) {
            this._warn(
                `animation[${animationIndex}] channel 引用了不存在的 sampler ` +
                `${channel.sampler}，已跳过`
            );
            return null;
        }

        const interpolation = this._toInterpolation(
            sampler.interpolation,
            animationIndex,
            target.node,
            path
        );

        let inputAccessor;
        let outputAccessor;
        try {
            inputAccessor = this._reader.getAccessor(sampler.input);
            outputAccessor = this._reader.getAccessor(sampler.output);
        } catch (error) {
            this._warn(
                `animation[${animationIndex}] 读取 sampler accessor 失败: ` +
                `${(error as Error).message}`
            );
            return null;
        }

        if (inputAccessor.type !== GLTF_ACCESSOR_TYPE.SCALAR) {
            this._warn(
                `animation[${animationIndex}] sampler.input 类型为 ${inputAccessor.type}，` +
                '应为 SCALAR'
            );
            return null;
        }

        const weights = path === 'weights';
        const expectedType = weights
            ? GLTF_ACCESSOR_TYPE.SCALAR
            : path === 'rotation'
                ? GLTF_ACCESSOR_TYPE.VEC4
                : GLTF_ACCESSOR_TYPE.VEC3;
        if (outputAccessor.type !== expectedType) {
            this._warn(
                `animation[${animationIndex}] node[${target.node}].${path} 的 output ` +
                `类型为 ${outputAccessor.type}，应为 ${expectedType}`
            );
            return null;
        }

        const timeData = this._readTimes(sampler.input, animationIndex, target.node, path);
        if (!timeData) return null;

        let rawValues: Float32Array;
        try {
            rawValues = this._reader.readAsFloat32(sampler.output);
        } catch (error) {
            this._warn(
                `animation[${animationIndex}] 读取 output 失败: ${(error as Error).message}`
            );
            return null;
        }

        const keyCount = timeData.times.length;
        const cubic = interpolation === ANIMATION_INTERPOLATE.CUBIC_SPLINE;
        const sectionCount = cubic ? 3 : 1;
        let components = path === 'rotation' ? 4 : 3;

        if (weights) {
            const totalComponents = keyCount * sectionCount;
            if (totalComponents <= 0 || outputAccessor.count % totalComponents !== 0) {
                this._warn(
                    `animation[${animationIndex}] node[${target.node}].weights 的 output ` +
                    `数量无法整除关键帧数`
                );
                return null;
            }
            components = outputAccessor.count / totalComponents;
            if (components <= 0 || !Number.isInteger(components)) {
                this._warn(
                    `animation[${animationIndex}] node[${target.node}].weights 的 ` +
                    `morph 数量非法: ${components}`
                );
                return null;
            }
        }

        const expectedLength = keyCount * components * sectionCount;
        if (rawValues.length !== expectedLength) {
            this._warn(
                `animation[${animationIndex}] node[${target.node}].${path} 的 output ` +
                `数量为 ${rawValues.length}，期望 ${expectedLength}`
            );
            return null;
        }

        return {
            node: target.node,
            path,
            interpolation,
            components,
            cubic,
            times: timeData.times,
            order: timeData.order,
            values: rawValues,
            valueType: weights
                ? ANIMATION_VALUE_TYPE.FLOAT_ARRAY
                : path === 'rotation'
                    ? ANIMATION_VALUE_TYPE.QUATERNION
                    : ANIMATION_VALUE_TYPE.VECTOR3,
            targetKind: weights
                ? ANIMATION_TARGET_KIND.MORPH
                : ANIMATION_TARGET_KIND.NODE,
        };
    }


    private _readTimes(
        accessorIndex: number,
        animationIndex: number,
        nodeIndex: number,
        path: string
    ): { times: number[]; order: number[] } | null {
        let values: Float32Array;
        try {
            values = this._reader.readAsFloat32(accessorIndex);
        } catch (error) {
            this._warn(
                `animation[${animationIndex}] 读取 input 失败: ${(error as Error).message}`
            );
            return null;
        }

        if (values.length === 0) {
            this._warn(
                `animation[${animationIndex}] node[${nodeIndex}].${path} 的 input 为空`
            );
            return null;
        }

        const times = Array.from(values);
        for (const time of times) {
            if (!Number.isFinite(time)) {
                this._warn(
                    `animation[${animationIndex}] node[${nodeIndex}].${path} 的 input ` +
                    '包含非有限数值'
                );
                return null;
            }
        }

        const order = times.map((_, index) => index);
        let sorted = true;
        for (let i = 1; i < times.length; i++) {
            if (times[i] < times[i - 1]) {
                sorted = false;
                break;
            }
        }

        if (!sorted) {
            order.sort((a, b) => times[a] - times[b]);
            this._warn(
                `animation[${animationIndex}] node[${nodeIndex}].${path} 的 input ` +
                '不是升序，已按时间排序'
            );
        }

        return {
            times: order.map(index => times[index]),
            order,
        };
    }

    private _toInterpolation(
        value: GLTF_INTERPOLATION | undefined,
        animationIndex: number,
        nodeIndex: number,
        path: string
    ): ANIMATION_INTERPOLATE {
        switch (value ?? GLTF_INTERPOLATION.LINEAR) {
            case GLTF_INTERPOLATION.STEP:
                return ANIMATION_INTERPOLATE.STEP;
            case GLTF_INTERPOLATION.CUBICSPLINE:
                return ANIMATION_INTERPOLATE.CUBIC_SPLINE;
            case GLTF_INTERPOLATION.LINEAR:
                return ANIMATION_INTERPOLATE.LINEAR;
            default:
                this._warn(
                    `animation[${animationIndex}] node[${nodeIndex}].${path} 的插值 ` +
                    `${String(value)} 不受支持，回退 LINEAR`
                );
                return ANIMATION_INTERPOLATE.LINEAR;
        }
    }


    /**
     * 将 glTF sampler 数据（可能经过时间排序）转换为 SoA channel。
     */
    private _createChannel(
        data: ChannelData,
        target: AnimationTarget
    ): AnimationChannel | null {
        const count = data.times.length;
        const components = data.components;
        const times = new Float32Array(data.times);
        const values = new Float32Array(count * components);
        let inTangents: Float32Array | null = null;
        let outTangents: Float32Array | null = null;

        if (data.cubic) {
            inTangents = new Float32Array(count * components);
            outTangents = new Float32Array(count * components);
            for (let i = 0; i < count; i++) {
                const key = data.order[i];
                const base = key * components * 3;
                const dst = i * components;
                for (let c = 0; c < components; c++) {
                    inTangents[dst + c] = data.values[base + c];
                    values[dst + c] = data.values[base + components + c];
                    outTangents[dst + c] = data.values[base + components * 2 + c];
                }
            }
        } else {
            for (let i = 0; i < count; i++) {
                const key = data.order[i];
                const base = key * components;
                const dst = i * components;
                for (let c = 0; c < components; c++) {
                    values[dst + c] = data.values[base + c];
                }
            }
        }

        try {
            return createAnimationChannel({
                target,
                valueType: data.valueType,
                interpolation: data.interpolation,
                times,
                values,
                components,
                inTangents,
                outTangents,
            });
        } catch (error) {
            this._warn(
                `animation 目标 ${target.kind}:${target.key}.${target.property} ` +
                `通道创建失败: ${(error as Error).message}`
            );
            return null;
        }
    }

    private _skinLabel(skinIndex: number): string {
        const name = this._json.skins?.[skinIndex]?.name?.trim();
        return name ? name.replace(/\s+/g, '_') : `skin${skinIndex}`;
    }

    private _uniqueName(baseName: string): string {
        let name = baseName;
        let index = 2;
        while (this._usedNames.has(name)) {
            name = `${baseName}_${index++}`;
        }
        this._usedNames.add(name);
        return name;
    }

    private _warn(message: string): void {
        console.warn(`[GltfAnimationBuilder] ${message}`);
    }
}

