import { ANIMATION_INTERPOLATE } from '../constant';
import { AnimationChannel } from './animation-channel';
import {
    ANIMATION_VALUE_TYPE,
    animationValueComponents,
    animationValueIsQuaternion,
} from './animation-target';

/**
 * 动画值描述（目标属性 / 分量 / 长度等）。
 * @group 动画
 */
export interface AnimationValueDescriptor {
    components: number;
    quaternion: boolean;
}

/**
 * 值类型注册表：
 * - 内置 Float / Vec / Quat / Color / Mat / FloatArray；
 * - 业务可注册自定义类型，只需提供分量数与是否四元数。
 */
export class InterpolatorRegistry {
    public static readonly default = new InterpolatorRegistry();

    private readonly _descriptors = new Map<ANIMATION_VALUE_TYPE, AnimationValueDescriptor>();

    private constructor() {
        for (const type of Object.values(ANIMATION_VALUE_TYPE) as ANIMATION_VALUE_TYPE[]) {
            this._descriptors.set(type, {
                components: animationValueComponents(type),
                quaternion: animationValueIsQuaternion(type),
            });
        }
    }

    public register(type: ANIMATION_VALUE_TYPE, descriptor: AnimationValueDescriptor): void {
        if (!Number.isInteger(descriptor.components) || descriptor.components < 0) {
            throw new Error(`[InterpolatorRegistry] 非法分量数: ${descriptor.components}`);
        }
        this._descriptors.set(type, { ...descriptor });
    }

    public get(type: ANIMATION_VALUE_TYPE): AnimationValueDescriptor {
        return this._descriptors.get(type) ?? { components: 1, quaternion: false };
    }
}

function isQuaternion(channel: AnimationChannel): boolean {
    return InterpolatorRegistry.default.get(channel.valueType).quaternion;
}

/**
 * SoA 通道采样器。
 * 只依赖 channel 的 times/values/切线与 components，不关心目标对象类型。
 */
export class AnimationChannelSampler {
    public static sample(
        channel: AnimationChannel,
        time: number,
        out: Float32Array,
        offset: number = 0
    ): void {
        const times = channel.times;
        const values = channel.values;
        const components = channel.components;
        const count = times.length;
        if (count === 0) return;

        const quaternion = isQuaternion(channel);
        const copy = (keyIndex: number): void => {
            const base = keyIndex * components;
            for (let c = 0; c < components; c++) {
                out[offset + c] = values[base + c];
            }
            if (quaternion) {
                this.normalizeQuaternion(out, offset);
            }
        };

        if (!Number.isFinite(time)) {
            copy(0);
            return;
        }
        if (time <= times[0]) {
            copy(0);
            return;
        }
        if (time >= times[count - 1]) {
            copy(count - 1);
            return;
        }

        let low = 0;
        let high = count - 1;
        while (low + 1 < high) {
            const mid = (low + high) >> 1;
            if (times[mid] <= time) low = mid;
            else high = mid;
        }

        const idx = low;
        const t0 = times[idx];
        const t1 = times[idx + 1];
        const span = t1 - t0;
        if (span <= 1e-12) {
            copy(idx);
            return;
        }

        if (channel.interpolation === ANIMATION_INTERPOLATE.STEP) {
            copy(idx);
            return;
        }

        const t = (time - t0) / span;
        const base0 = idx * components;
        const base1 = (idx + 1) * components;

        if (
            channel.interpolation === ANIMATION_INTERPOLATE.CUBIC_SPLINE &&
            channel.inTangents &&
            channel.outTangents
        ) {
            const t2 = t * t;
            const t3 = t2 * t;
            const w0 = 2 * t3 - 3 * t2 + 1;
            const w1 = span * (t3 - 2 * t2 + t);
            const w2 = -2 * t3 + 3 * t2;
            const w3 = span * (t3 - t2);

            // glTF 的旋转关键帧允许用 q / -q 表示同一姿态。若两个关键帧位于
            // 相反半球，逐分量三次插值会穿过零点并产生剧烈翻转；这里把后一个
            // 关键帧及其入切线一起取反，保证插值走最短弧。
            let nextSign = 1;
            if (quaternion && components === 4) {
                let dot = 0;
                for (let c = 0; c < 4; c++) {
                    dot += values[base0 + c] * values[base1 + c];
                }
                if (dot < 0) nextSign = -1;
            }

            for (let c = 0; c < components; c++) {
                out[offset + c] =
                    w0 * values[base0 + c] +
                    w1 * channel.outTangents[base0 + c] +
                    nextSign * (
                        w2 * values[base1 + c] +
                        w3 * channel.inTangents[base1 + c]
                    );
            }
        } else if (quaternion && components === 4) {
            // LINEAR 四元数使用最短弧球面插值（blend 内部处理 dot < 0 的半球对齐）
            this.blend(values, base0, values, base1, t, out, offset, 4, true);
        } else {
            for (let c = 0; c < components; c++) {
                const v0 = values[base0 + c];
                const v1 = values[base1 + c];
                out[offset + c] = v0 + (v1 - v0) * t;
            }
        }

        if (quaternion) {
            this.normalizeQuaternion(out, offset);
        }
    }


    /**
     * 将 a / b 按 t 混合到 out。
     * quaternion=true 时使用最短弧球面插值，否则逐分量线性。
     */
    public static blend(
        a: Float32Array,
        aOffset: number,
        b: Float32Array,
        bOffset: number,
        t: number,
        out: Float32Array,
        outOffset: number,
        components: number,
        quaternion: boolean
    ): void {
        if (t <= 0) {
            for (let c = 0; c < components; c++) out[outOffset + c] = a[aOffset + c];
            return;
        }
        if (t >= 1) {
            for (let c = 0; c < components; c++) out[outOffset + c] = b[bOffset + c];
            return;
        }

        if (!quaternion || components !== 4) {
            for (let c = 0; c < components; c++) {
                const va = a[aOffset + c];
                const vb = b[bOffset + c];
                out[outOffset + c] = va + (vb - va) * t;
            }
            return;
        }

        let dot = 0;
        for (let c = 0; c < 4; c++) dot += a[aOffset + c] * b[bOffset + c];

        let bSign = 1;
        if (dot < 0) {
            dot = -dot;
            bSign = -1;
        }

        if (dot > 0.9995) {
            for (let c = 0; c < 4; c++) {
                const va = a[aOffset + c];
                const vb = b[bOffset + c] * bSign;
                out[outOffset + c] = va + (vb - va) * t;
            }
            this.normalizeQuaternion(out, outOffset);
            return;
        }

        const theta = Math.acos(Math.min(1, dot));
        const sinTheta = Math.sin(theta);
        const wa = Math.sin((1 - t) * theta) / sinTheta;
        const wb = Math.sin(t * theta) / sinTheta * bSign;

        for (let c = 0; c < 4; c++) {
            out[outOffset + c] = a[aOffset + c] * wa + b[bOffset + c] * wb;
        }
        this.normalizeQuaternion(out, outOffset);
    }

    public static normalizeQuaternion(buffer: Float32Array, offset: number): void {
        const x = buffer[offset];
        const y = buffer[offset + 1];
        const z = buffer[offset + 2];
        const w = buffer[offset + 3];
        const length = Math.hypot(x, y, z, w);
        if (length > 1e-9) {
            buffer[offset] = x / length;
            buffer[offset + 1] = y / length;
            buffer[offset + 2] = z / length;
            buffer[offset + 3] = w / length;
        } else {
            buffer[offset] = 0;
            buffer[offset + 1] = 0;
            buffer[offset + 2] = 0;
            buffer[offset + 3] = 1;
        }
    }
}
