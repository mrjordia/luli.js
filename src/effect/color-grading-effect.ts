import { RGPostEffect, RGPostEffectContext } from '../core/frame-graph/frame-graph-chain';
import { RGPassIO } from '../core/frame-graph/frame-graph-executor';
import { PostPassUniforms } from './post-pass-uniforms';

/**
 * Color Grading（ADR-0002 Phase 3）。
 *
 * 参数化调色：曝光 / 对比度 / gamma / 饱和度 / 色调 / 提亮。
 *
 * > 3D LUT 纹理尚未接入（需要 LUT 资源与采样管线），
 * > 当前用参数化实现覆盖「Color Grading」需求；LUT 作为后续增强。
 */
export class ColorGradingEffect implements RGPostEffect {
    public readonly name = 'ColorGradingEffect';
    public enabled = true;

    /** 曝光（EV）。 */
    public exposure = 0;
    /** 对比度（1 = 不变）。 */
    public contrast = 1;
    /** 饱和度（1 = 不变，0 = 灰度）。 */
    public saturation = 1;
    /** gamma（1 = 不变，>1 提亮暗部）。 */
    public gamma = 1;
    /** 通道乘算（色调）。 */
    public tintR = 1;
    public tintG = 1;
    public tintB = 1;
    /** 提亮（线性加项）。 */
    public lift = 0;

    private readonly _pass = new PostPassUniforms('post/color-grading');

    declare(ctx: RGPostEffectContext): void {
        const out = ctx.output({ scale: 1 });
        ctx.pass({
            name: ctx.name('grading'),
            reads: [ctx.input],
            writes: [out],
            execute: (io: RGPassIO) => {
                const format = io.format(out);
                const dst = io.size(out);
                this._pass.prepare(format);

                const slot = io.uniforms();
                // p0 = (exposure, contrast, saturation, lift)
                slot.data[0] = dst.width;
                slot.data[1] = dst.height;
                slot.data[4] = this.exposure;
                slot.data[5] = this.contrast;
                slot.data[6] = this.saturation;
                slot.data[7] = this.lift;
                // p1 = (tintR, tintG, tintB, gamma)
                slot.data[8] = this.tintR;
                slot.data[9] = this.tintG;
                slot.data[10] = this.tintB;
                slot.data[11] = this.gamma;

                const bound = this._pass.bind([io.view(ctx.input)], io.uniformBuffer, slot);
                io.draw(out, this._pass.pipeline(format), bound.bindGroup, {
                    source: ctx.input,
                    dynamicOffsets: bound.dynamicOffsets,
                });
            },
        });
    }

    public destroy(): void {
        this._pass.destroy();
    }
}
