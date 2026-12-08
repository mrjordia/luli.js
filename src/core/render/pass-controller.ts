import { Renderer } from "../renderer";
import { Viewport } from "../viewport";
import { isRenderTarget } from "../render-target";

/**
 * Pass 控制器：管理 `GPURenderPassEncoder` 的开启 / 结束与深度清屏。
 * @group 渲染管
 */
export class PassController {
    public currentPass: GPURenderPassEncoder | null = null;
    public currentViewport: Viewport | null = null;

    private _commandEncoder: GPUCommandEncoder | null = null;
    private _renderer: Renderer;

    constructor(renderer: Renderer) {
        this._renderer = renderer;
    }

    public set commandEncoder(value: GPUCommandEncoder | null) {
        this._commandEncoder = value;
    }

    public beginViewportRenderPass(viewport: Viewport): void {
        if (!this._commandEncoder) return;
        this.currentViewport = viewport;
        const clear = viewport.clearOptions;
        const rt = viewport.renderTarget;
        const useMSAA = this._renderer.renderAttachmentManager.sampleCount > 1 && this._renderer.renderAttachmentManager.msaaTextureResource.getView();

        let colorAttach: GPURenderPassColorAttachment;
        let depthAttach: GPURenderPassDepthStencilAttachment | undefined;

        if (isRenderTarget(rt)) {
            colorAttach = rt.getColorAttachment(clear.colorClearValue, clear.colorLoadOp, clear.colorStoreOp);
            depthAttach = rt.getDepthStencilAttachment(
                clear.depthClearValue, clear.stencilClearValue,
                clear.depthLoadOp, clear.depthStoreOp, clear.stencilLoadOp, clear.stencilStoreOp
            );
        } else {
            colorAttach = {
                view: useMSAA ? this._renderer.renderAttachmentManager.msaaTextureResource.getView() : this._renderer.currentTextureView,
                resolveTarget: useMSAA ? this._renderer.currentTextureView : undefined,
                clearValue: [clear.colorClearValue.r, clear.colorClearValue.g, clear.colorClearValue.b, clear.colorClearValue.a],
                loadOp: clear.colorLoadOp,
                storeOp: clear.colorStoreOp
            };
            depthAttach = this._renderer.renderAttachmentManager.depthStencilTextureResource.texture
                ? {
                    view: this._renderer.renderAttachmentManager.depthStencilTextureResource.getView(),
                    depthClearValue: clear.depthClearValue,
                    depthLoadOp: clear.depthLoadOp,
                    depthStoreOp: clear.depthStoreOp,
                    stencilClearValue: clear.stencilClearValue,
                    stencilLoadOp: clear.stencilLoadOp,
                    stencilStoreOp: clear.stencilStoreOp
                }
                : undefined;
        }

        this.currentPass = this._commandEncoder.beginRenderPass({
            colorAttachments: [colorAttach],
            depthStencilAttachment: depthAttach
        });

        this.currentPass.setViewport(viewport.pixelX, viewport.pixelY, viewport.pixelWidth, viewport.pixelHeight, 0, 1);
        this.currentPass.setScissorRect(viewport.pixelX, viewport.pixelY, viewport.pixelWidth, viewport.pixelHeight);
    }

    public endViewportRenderPass(): void {
        this.currentPass?.end();
        this.currentPass = null;
    }

    public clearDepthAttachment(): void {
        if (!this._commandEncoder || !this.currentViewport || !this.currentPass) return;
        this.currentPass.end();
        this.currentPass = null;

        const vp = this.currentViewport;
        const clear = vp.clearOptions;

        const clearDesc: GPURenderPassDescriptor = {
            colorAttachments: [],
            depthStencilAttachment: this._renderer.renderAttachmentManager.depthStencilTextureResource.texture
                ? {
                    view: this._renderer.renderAttachmentManager.depthStencilTextureResource.getView(),
                    depthClearValue: clear.depthClearValue,
                    depthLoadOp: "clear",
                    depthStoreOp: "store",
                    stencilClearValue: clear.stencilClearValue,
                    stencilLoadOp: "clear",
                    stencilStoreOp: "store"
                }
                : undefined
        };

        const clearPass = this._commandEncoder.beginRenderPass(clearDesc);
        clearPass.setViewport(vp.pixelX, vp.pixelY, vp.pixelWidth, vp.pixelHeight, 0, 1);
        clearPass.setScissorRect(vp.pixelX, vp.pixelY, vp.pixelWidth, vp.pixelHeight);
        clearPass.end();

        const resumeDesc = this._createResumeDesc(vp);
        this.currentPass = this._commandEncoder.beginRenderPass(resumeDesc);
        this.currentPass.setViewport(vp.pixelX, vp.pixelY, vp.pixelWidth, vp.pixelHeight, 0, 1);
        this.currentPass.setScissorRect(vp.pixelX, vp.pixelY, vp.pixelWidth, vp.pixelHeight);
    }

    private _createResumeDesc(vp: Viewport): GPURenderPassDescriptor {
        const clear = vp.clearOptions;
        const useMSAA = this._renderer.renderAttachmentManager.sampleCount > 1 && this._renderer.renderAttachmentManager.msaaTextureResource.getView();

        return {
            colorAttachments: [{
                view: useMSAA ? this._renderer.renderAttachmentManager.msaaTextureResource.getView() : this._renderer.currentTextureView,
                resolveTarget: useMSAA ? this._renderer.currentTextureView : undefined,
                loadOp: "load",
                storeOp: clear.colorStoreOp
            }],
            depthStencilAttachment: this._renderer.renderAttachmentManager.depthStencilTextureResource.texture
                ? {
                    view: this._renderer.renderAttachmentManager.depthStencilTextureResource.getView(),
                    depthLoadOp: "load",
                    depthStoreOp: clear.depthStoreOp,
                    stencilLoadOp: "load",
                    stencilStoreOp: clear.stencilStoreOp
                }
                : undefined
        };
    }

    public destroy(): void {
        this.currentPass = null;
        this.currentViewport = null;
        this._commandEncoder = null;
    }
}