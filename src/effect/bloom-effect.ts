import { RGPostEffect, RGPostEffectContext } from '../core/frame-graph/frame-graph-chain';
import { RGPassIO } from '../core/frame-graph/frame-graph-executor';
import { PostPassUniforms } from './post-pass-uniforms';

/**
 * 金字塔 Bloom。
 *
 * 结构：
 *
 * ```text
 * scene ──prefilter(软膝)──▶ down0 ──downsample──▶ down1 … down(n-1)
 *                              ◀──upsample── up(n-2) … up0
 * scene + up0 ──composite──▶ out
 * ```
 *
 * - 多尺度（默认 5 级），光晕有连续衰减；
 * - 软膝阈值，高光边缘不突变、移动时不闪烁；
 * - 降采样带 Karis 亮度限幅，抑制 firefly；
 * - 升采样 9-tap tent 逐级累加，形成层次；
 * - 中间链默认 `rgba16float`（由链统一决定），不受 8-bit 场景格式限制。
 * @group 特效
 */
export class BloomEffect implements RGPostEffect {
    /** 效果名称（用于 Pass 前缀与诊断）。 */
    public readonly name = 'BloomEffect';
    /** 是否启用（关闭时不产生任何资源与 Pass）。 */
    public enabled = true;

    /** 亮度阈值（软膝中心）。HDR 场景建议 ≥1.0。 */
    public threshold = 1.0;
    /** 软膝宽度。 */
    public knee = 0.5;
    /** 叠加强度。 */
    public intensity = 0.8;
    /** 升采样散射系数（越大越向外扩）。 */
    public scatter = 0.7;
    /** 合成时以 bloom 为主的比例（0 = 纯叠加，1 = 以 bloom 为主）。 */
    public compositeMix = 0.0;
    /** mip 级数（1..6）。 */
    public levels = 5;

    /**
     * 影响资源结构的参数签名（此处为 mip 级数）；变化时后处理链会重建资源。
     * @returns 级数签名
     */
    public resourceKey(): string {
        return `levels:${Math.max(1, Math.min(6, Math.floor(this.levels)))}`;
    }

    private readonly _prefilter = new PostPassUniforms('post/bloom/prefilter');
    private readonly _down = new PostPassUniforms('post/bloom/downsample');
    private readonly _up = new PostPassUniforms('post/bloom/upsample', 1);
    private readonly _composite = new PostPassUniforms('post/bloom/composite', 1);

    /**
     * 声明 Bloom 的资源与 Pass（前置 prefilter、降采样金字塔、升采样累加、合成）。
     * @param ctx effect 声明上下文
     */
    declare(ctx: RGPostEffectContext): void {
        const levels = Math.max(1, Math.min(6, Math.floor(this.levels)));

        // 亮度预过滤放在 1/2 分辨率：省带宽，且降采样本就只要低频
        const down: string[] = [ctx.resource('down0', { scale: 0.5 })];

        ctx.pass({
            name: ctx.name('prefilter'),
            reads: [ctx.input],
            writes: [down[0]],
            execute: io => this._runPrefilter(io, ctx.input, down[0]),
        });

        // 降采样金字塔
        for (let i = 1; i < levels; i++) {
            const scale = 1 / Math.pow(2, i + 1);
            const target = ctx.resource(`down${i}`, { scale });
            ctx.pass({
                name: ctx.name(`down${i}`),
                reads: [down[i - 1]],
                writes: [target],
                execute: io => this._runDownsample(io, down[i - 1], target),
            });
            down.push(target);
        }

        // 升采样累加：从最粗一级逐级回到 1/2
        let coarse = down[levels - 1];
        let bloomResult = coarse;
        for (let i = levels - 2; i >= 0; i--) {
            const scale = 1 / Math.pow(2, i + 1);
            const target = ctx.resource(`up${i}`, { scale });
            const fine = down[i];
            const source = coarse;
            ctx.pass({
                name: ctx.name(`up${i}`),
                reads: [source, fine],
                writes: [target],
                execute: io => this._runUpsample(io, source, fine, target),
            });
            bloomResult = target;
            coarse = target;
        }

        const out = ctx.output({ scale: 1 });

        ctx.pass({
            name: ctx.name('composite'),
            reads: [ctx.input, bloomResult],
            writes: [out],
            execute: io => this._runComposite(io, ctx.input, bloomResult, out),
        });
    }

    /** 亮度软膝预过滤 Pass（1/2 分辨率）。 */
    private _runPrefilter(io: RGPassIO, source: string, target: string): void {
        const format = io.format(target);
        const dst = io.size(target);
        this._prefilter.prepare(format);
        // 一 Pass 一槽位（C-U1）：参数写进本 Pass 专属偏移
        const slot = io.uniforms();
        slot.data[0] = dst.width;
        slot.data[1] = dst.height;
        slot.data[4] = this.threshold;
        slot.data[5] = this.knee;
        const bound = this._prefilter.bind([io.view(source)], io.uniformBuffer, slot);
        io.draw(target, this._prefilter.pipeline(format), bound.bindGroup, {
            source,
            dynamicOffsets: bound.dynamicOffsets,
        });
    }

    /** 降采样（Karis 亮度限幅）Pass。 */
    private _runDownsample(io: RGPassIO, source: string, target: string): void {
        const format = io.format(target);
        const src = io.size(source);
        const dst = io.size(target);
        this._down.prepare(format);
        const slot = io.uniforms();
        slot.data[0] = dst.width;
        slot.data[1] = dst.height;
        // p0.xy = 源纹理 texel 尺寸
        slot.data[4] = 1 / Math.max(src.width, 1);
        slot.data[5] = 1 / Math.max(src.height, 1);
        const bound = this._down.bind([io.view(source)], io.uniformBuffer, slot);
        io.draw(target, this._down.pipeline(format), bound.bindGroup, {
            source,
            dynamicOffsets: bound.dynamicOffsets,
        });
    }

    /** 升采样 9-tap tent 累加 Pass。 */
    private _runUpsample(io: RGPassIO, source: string, fine: string, target: string): void {
        const format = io.format(target);
        const fineSize = io.size(fine);
        const dst = io.size(target);
        this._up.prepare(format);
        const slot = io.uniforms();
        slot.data[0] = dst.width;
        slot.data[1] = dst.height;
        // p0.xy = 细一级 texel 尺寸；p0.z = scatter
        slot.data[4] = 1 / Math.max(fineSize.width, 1);
        slot.data[5] = 1 / Math.max(fineSize.height, 1);
        slot.data[6] = this.scatter;
        const bound = this._up.bind([io.view(source), io.view(fine)], io.uniformBuffer, slot);
        io.draw(target, this._up.pipeline(format), bound.bindGroup, {
            source,
            dynamicOffsets: bound.dynamicOffsets,
        });
    }

    /** 场景 + bloom 合成输出 Pass。 */
    private _runComposite(io: RGPassIO, scene: string, bloom: string, target: string): void {
        const format = io.format(target);
        const dst = io.size(target);
        this._composite.prepare(format);
        const slot = io.uniforms();
        slot.data[0] = dst.width;
        slot.data[1] = dst.height;
        slot.data[4] = this.intensity;
        slot.data[5] = this.compositeMix;
        const bound = this._composite.bind([io.view(scene), io.view(bloom)], io.uniformBuffer, slot);
        io.draw(target, this._composite.pipeline(format), bound.bindGroup, {
            source: scene,
            dynamicOffsets: bound.dynamicOffsets,
        });
    }

    /** 释放各 Pass 的 uniform 资源。 */
    public destroy(): void {
        this._prefilter.destroy();
        this._down.destroy();
        this._up.destroy();
        this._composite.destroy();
    }
}
