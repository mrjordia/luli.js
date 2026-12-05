import { RGPostEffect, RGPostEffectContext } from '../core/frame-graph/frame-graph-chain';
import { RGPassIO } from '../core/frame-graph/frame-graph-executor';
import { PostPassUniforms } from './post-pass-uniforms';

/**
 * FXAA 后处理（ADR-0002 Phase 3）。
 *
 * 单 Pass：读链输入 → 写链输出，全分辨率。
 * 属于 `POST_SCOPE.VIEW`（只作用于当前视口）。
 */
export class FxaaEffect implements RGPostEffect {
    public readonly name = 'FxaaEffect';
    public enabled = true;
    /** 边缘阈值（越大越激进）。 */
    public threshold = 0.0312;

    private readonly _pass = new PostPassUniforms('post/fxaa');

    declare(ctx: RGPostEffectContext): void {
        const out = ctx.output({ scale: 1 });
        ctx.pass({
            name: ctx.name('fxaa'),
            reads: [ctx.input],
            writes: [out],
            execute: (io: RGPassIO) => {
                const format = io.format(out);
                const dst = io.size(out);
                this._pass.prepare(format);

                const slot = io.uniforms();
                slot.data[0] = dst.width;
                slot.data[1] = dst.height;
                slot.data[4] = 1 / Math.max(dst.width, 1);   // p0.x = texelX
                slot.data[5] = 1 / Math.max(dst.height, 1);  // p0.y = texelY
                slot.data[6] = this.threshold;               // p0.z = 边缘阈值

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
