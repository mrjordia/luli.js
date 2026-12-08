import { AnimationClip } from './animation-clip';

/**
 * 一维混合采样项（阈值 + 姿态）。
 * @group 动画
 */
export interface AnimationBlendSample1D {
    threshold: number;
    clip: AnimationClip;
}

/**
 * 二维混合采样项（二维坐标 + 姿态）。
 * @group 动画
 */
export interface AnimationBlendSample2D {
    x: number;
    y: number;
    clip: AnimationClip;
}

/** 混合树参数读取函数：按参数名返回数值。 */
export type AnimationBlendTreeParameterReader = (name: string) => number;

/**
 * 动画混合树：按参数在多个姿态间做 1D / 2D 混合。
 * @group 动画
 */
export interface AnimationBlendTree {
    readonly parameterNames: ReadonlyArray<string>;
    getClips(): AnimationClip[];
    /**
     * 将当前参数映射为 clip -> 权重；out 会被清空。
     * 同一 clip 多次出现时权重累加。
     */
    evaluate(read: AnimationBlendTreeParameterReader, out: Map<AnimationClip, number>): void;
}

function addWeight(out: Map<AnimationClip, number>, clip: AnimationClip, weight: number): void {
    if (weight <= 0) return;
    out.set(clip, (out.get(clip) ?? 0) + weight);
}

/** 1D 混合树：按单个参数在相邻阈值之间线性混合 */
export class AnimationBlendTree1D implements AnimationBlendTree {
    public readonly parameterNames: ReadonlyArray<string>;
    public readonly samples: ReadonlyArray<AnimationBlendSample1D>;

    constructor(parameter: string, samples: AnimationBlendSample1D[]) {
        this.parameterNames = [parameter];
        this.samples = samples.slice().sort((a, b) => a.threshold - b.threshold);
        this._parameter = parameter;
    }

    private readonly _parameter: string;

    public getClips(): AnimationClip[] {
        const clips = new Set<AnimationClip>();
        for (const sample of this.samples) clips.add(sample.clip);
        return Array.from(clips);
    }

    public evaluate(
        read: AnimationBlendTreeParameterReader,
        out: Map<AnimationClip, number>
    ): void {
        out.clear();
        if (this.samples.length === 0) return;
        if (this.samples.length === 1) {
            addWeight(out, this.samples[0].clip, 1);
            return;
        }

        const value = read(this._parameter);
        if (!Number.isFinite(value) || value <= this.samples[0].threshold) {
            addWeight(out, this.samples[0].clip, 1);
            return;
        }
        const last = this.samples[this.samples.length - 1];
        if (value >= last.threshold) {
            addWeight(out, last.clip, 1);
            return;
        }

        for (let i = 0; i < this.samples.length - 1; i++) {
            const a = this.samples[i];
            const b = this.samples[i + 1];
            if (value < a.threshold || value > b.threshold) continue;

            const span = b.threshold - a.threshold;
            const t = span <= 1e-9 ? 1 : (value - a.threshold) / span;
            addWeight(out, a.clip, 1 - t);
            addWeight(out, b.clip, t);
            return;
        }
    }
}

/**
 * 2D 混合树：使用反距离权重（IDW）混合样本。
 * 相比 Delaunay 三角化实现简单，参数点落在样本外时仍然连续。
 */
export class AnimationBlendTree2D implements AnimationBlendTree {
    public readonly parameterNames: ReadonlyArray<string>;
    public readonly samples: ReadonlyArray<AnimationBlendSample2D>;
    private readonly _parameterX: string;
    private readonly _parameterY: string;

    constructor(
        parameterX: string,
        parameterY: string,
        samples: AnimationBlendSample2D[]
    ) {
        this.parameterNames = [parameterX, parameterY];
        this.samples = samples.slice();
        this._parameterX = parameterX;
        this._parameterY = parameterY;
    }

    public getClips(): AnimationClip[] {
        const clips = new Set<AnimationClip>();
        for (const sample of this.samples) clips.add(sample.clip);
        return Array.from(clips);
    }

    public evaluate(
        read: AnimationBlendTreeParameterReader,
        out: Map<AnimationClip, number>
    ): void {
        out.clear();
        if (this.samples.length === 0) return;
        if (this.samples.length === 1) {
            addWeight(out, this.samples[0].clip, 1);
            return;
        }

        const x = read(this._parameterX);
        const y = read(this._parameterY);
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            addWeight(out, this.samples[0].clip, 1);
            return;
        }

        const distances: number[] = [];
        let total = 0;
        for (let i = 0; i < this.samples.length; i++) {
            const sample = this.samples[i];
            const dx = x - sample.x;
            const dy = y - sample.y;
            const d2 = dx * dx + dy * dy;
            if (d2 <= 1e-10) {
                addWeight(out, sample.clip, 1);
                return;
            }
            const w = 1 / (d2 + 1e-6);
            distances.push(w);
            total += w;
        }

        for (let i = 0; i < this.samples.length; i++) {
            addWeight(out, this.samples[i].clip, distances[i] / total);
        }
    }
}
