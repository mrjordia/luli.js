import { Renderer } from "../renderer";
import { Viewport } from "../viewport";
import { ATTACHMENT_LOAD_OP, PASS_NAME, PASS_PRIORITY } from "../../constant";
import { RenderPass } from "./render-pass";
import { RenderPassDesc } from "../render/render-command";
import { RenderCommandQueue } from "../render/render-command-queue";
import { ViewportClearOptions } from '../viewport';
import { COLOR_PIPELINE_MODE } from '../../color/color-management';
import { COLOR_SPACE, srgbToLinear3 } from '../../color/color-space';

/**
 * 解析清屏色（纯函数，便于单测）。
 * - LDR 直出 Canvas：保持原始 sRGB 清屏色；
 * - LDR 中间 RT / HDR RT：按目标 colorSpace 转线性。
 */
export function resolveClearColor(
  clear: Pick<ViewportClearOptions, 'colorClearValue' | 'colorClearColorSpace'>,
  mode: COLOR_PIPELINE_MODE,
  targetColorSpace?: COLOR_SPACE
): [number, number, number, number] {
  const color = clear.colorClearValue;
  const target = targetColorSpace
    ?? (mode === COLOR_PIPELINE_MODE.HDR ? COLOR_SPACE.LINEAR_SRGB : COLOR_SPACE.SRGB);
  const convert = target === COLOR_SPACE.LINEAR_SRGB
    && (clear.colorClearColorSpace ?? COLOR_SPACE.SRGB) === COLOR_SPACE.SRGB;
  if (!convert) {
    return [color.r, color.g, color.b, color.a];
  }
  const [r, g, b] = srgbToLinear3(color.r, color.g, color.b);
  return [r, g, b, color.a];
}

export class ClearPass extends RenderPass {
  public readonly name = PASS_NAME.CLEAR;
  public readonly priority = PASS_PRIORITY.CLEAR;

  public render(renderer: Renderer, viewport: Viewport): void {
    const queue: RenderCommandQueue = viewport.commandQueue;
    const clear = viewport.clearOptions;
    const clearColor = resolveClearColor(
      clear,
      viewport.effectiveColorManagement.mode,
      viewport.sceneColorSpace
    );

    // 共享场景目标新建/重建后的首帧必须清深度：
    // 此前若配置 depthLoadOp = LOAD，会读取未定义内容（ADR §4.3 / 契约 C4）。
    const forceSharedDepthInit = viewport.usesSharedSceneTarget
      && renderer.consumeSharedSceneInit();

    const desc: RenderPassDesc = {
      renderTarget: viewport.colorTarget,
      colorLoadOp: (() => {
        // Canvas 级共享 HDR 场景目标：所有共享视口写同一张目标。
        // 只有本帧第一个共享视口负责清屏，后续视口即使配置 CLEAR 也必须 LOAD，
        // 否则会把前面视口已经画好的内容擦掉（深度仍按各视口配置处理）。
        //
        // Phase 4：使用**独立的场景清屏令牌**，不再消费 Canvas 令牌。
        if (viewport.usesSharedSceneTarget) {
          return renderer.claimSharedSceneClear()
            ? ATTACHMENT_LOAD_OP.CLEAR
            : ATTACHMENT_LOAD_OP.LOAD;
        }
        if (clear.colorLoadOp === ATTACHMENT_LOAD_OP.LOAD) {
          // 私有 HDR 场景目标不是共享 Canvas。
          // 多视口示例里的 LOAD 原本用于“保留上一个视口写进 Canvas 的内容”；
          // 在私有 HDR 目标下它会导致这个新目标完全不初始化（黑屏/未定义内容）。
          // 因此私有场景目标必须清屏；用户 RenderTarget 仍尊重显式 LOAD。
          if (viewport.sceneTarget) {
            return ATTACHMENT_LOAD_OP.CLEAR;
          }
          return ATTACHMENT_LOAD_OP.LOAD;
        }
        // 直接写 Canvas 时，只有本帧第一个视口负责清屏，后续视口必须 LOAD，
        // 否则 WebGPU 的 loadOp=clear 会清掉整个 Canvas（不受 scissor 限制）。
        if (!viewport.colorTarget) {
          return renderer.claimCanvasClear()
            ? ATTACHMENT_LOAD_OP.CLEAR
            : ATTACHMENT_LOAD_OP.LOAD;
        }
        return clear.colorLoadOp;
      })(),
      colorStoreOp: clear.colorStoreOp,
      depthLoadOp: forceSharedDepthInit ? ATTACHMENT_LOAD_OP.CLEAR : clear.depthLoadOp,
      depthStoreOp: clear.depthStoreOp,
      stencilLoadOp: clear.stencilLoadOp,
      stencilStoreOp: clear.stencilStoreOp,
      clearColor,
      depthClearValue: clear.depthClearValue,
      stencilClearValue: clear.stencilClearValue,
      depthWrite: viewport.depthOptions.depthWriteEnabled,
      depthCompare: viewport.depthOptions.depthCompare,
      depthOnly: false,
      depthStencilView: undefined,
      viewportX: viewport.pixelX,
      viewportY: viewport.pixelY,
      viewportW: viewport.pixelWidth,
      viewportH: viewport.pixelHeight
    };

    queue.enqueueBeginPass(desc);
  }
}