import { AbstractMaterial } from "../../material/abstract-material";
import { AbstractMeshMaterial } from "../../material/abstract-mesh-material";
import { ViewportDepthOptions } from "../viewport";
import { BLEND_MODE, CULL_MODE, MESH_MATERIAL_SIDE, TOPOLOGY } from "../../constant";
import { GPURenderPipelineResource } from "../resource/gpu-render-pipeline-resource";
import { ResourceManager } from "../resource/resource-manager";
import { GPUPipelineLayoutResource } from "../resource/gpu-pipeline-layout-resource";
import { getGPUDevice } from '../gpu-device-provider';
import { RenderableGeometry } from "../../geometry/renderable-geometry";
import { resolveStencilState, toGPUStencilFace } from "./stencil-state";
import { DEFAULT_MATERIAL_SHADER_CONTEXT, MaterialShaderContext } from "../../material/material-shader-context";

/**
 * 材质混合模式 → WebGPU blend state。
 * 纯函数暴露给单测，避免为验证混合因子而构造模拟 GPU 管线。
 */
export function resolveBlendState(mode: BLEND_MODE): GPUBlendState {
    switch (mode) {
        case BLEND_MODE.ADDITIVE:
            return {
                color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
                alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
            };
        case BLEND_MODE.PREMULTIPLIED:
            return {
                color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
            };
        default:
            return {
                color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
                alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
            };
    }
}

/**
 * 颜色写掩码：`colorWrite = false` 时输出 writeMask 0（只写深度/模板）。
 * 纯函数暴露给单测，避免构造模拟 GPU 管线。
 */
export function resolveColorWriteMask(material: AbstractMaterial): number {
    return material.colorWrite ? 0xF : 0x0;
}

/**
 * 深度/模板状态：把材质级覆盖与视口默认值合成为管线 `depthStencil` 状态。
 *
 * - `depthWriteEnabled` / `depthCompare`：材质覆盖优先，否则沿用视口；
 * - 模板：由 `material.stencilMode` 解析（语义化，变体数量有界）；
 * - 模板参考值是动态状态（`RenderPassEncoder.setStencilReference`），不在管线里。
 */
export function resolveDepthStencilState(
    material: AbstractMaterial,
    depthOpts: ViewportDepthOptions
): GPUDepthStencilState {
    const stencil = resolveStencilState(material.stencilMode);
    return {
        format: 'depth24plus-stencil8',
        depthWriteEnabled: material.depthWriteEnabled ?? depthOpts.depthWriteEnabled,
        depthCompare: (material.depthCompare ?? depthOpts.depthCompare) as unknown as GPUCompareFunction,
        stencilFront: toGPUStencilFace(stencil.front),
        stencilBack: toGPUStencilFace(stencil.back),
        stencilReadMask: stencil.readMask,
        stencilWriteMask: stencil.writeMask,
    };
}

/**
 * 管线管理器：按描述符缓存并按需创建 `GPURenderPipeline` / `GPUComputePipeline`。
 * @group 渲染管
 */
export class PipelineManager {
  private _cache = new Map<string, GPURenderPipelineResource>();
  private _layoutCache = new Map<string, GPUPipelineLayoutResource>();
  /**
   * 为 GPU 布局对象分配稳定数字 id。
   * 直接把 GPU 对象拼进字符串不可靠（同一份描述可能字符串化相同或带随机 label），
   * 多视口各自持有不同布局对象时容易撞键，导致复用错误的 pipeline layout。
   */
  private _layoutIds = new WeakMap<GPUBindGroupLayout, number>();
  private _nextLayoutId = 1;

  private getLayoutId(layout: GPUBindGroupLayout): number {
    let id = this._layoutIds.get(layout);
    if (id === undefined) {
      id = this._nextLayoutId++;
      this._layoutIds.set(layout, id);
    }
    return id;
  }

  public getOrCreate(
    geometry: RenderableGeometry,
    material: AbstractMaterial,
    format: GPUTextureFormat,
    sampleCount: number,
    depthOpts: ViewportDepthOptions,
    cameraLayout: GPUBindGroupLayout,
    lightLayout: GPUBindGroupLayout,
    objectLayout: GPUBindGroupLayout,
    shaderContext: MaterialShaderContext = DEFAULT_MATERIAL_SHADER_CONTEXT
  ): GPURenderPipeline | null {
    const materialLayout = material.bindGroupLayout;
    if (!materialLayout) {
      return null;
    }

    const cameraLayoutId = this.getLayoutId(cameraLayout);
    const lightLayoutId = this.getLayoutId(lightLayout);
    const objectLayoutId = this.getLayoutId(objectLayout);
    const materialLayoutId = this.getLayoutId(materialLayout);

    // 顶点布局签名与材质特征签名都由对象自身缓存，热路径只剩字符串拼接。
    // 注意：material.blend 决定 fragment 的混合状态（alpha blending），必须进入键，
    // 否则运行期把 opacity 从 1 调到 <1 会继续使用"无混合"的旧管线。
    // 材质级 depthWriteEnabled（null = 视口默认）同样必须进入键。
    const depthWriteEnabled = material.depthWriteEnabled ?? depthOpts.depthWriteEnabled;
    const key = `${geometry.getPipelineSignature()}_${geometry.isSkinned ? 1 : 0}_${geometry.isInstanced ? 1 : 0}_${material.id}_${material.featureKey}_${material.blend ? 1 : 0}_${format}_${sampleCount}_${depthWriteEnabled}_${depthOpts.depthCompare}_${cameraLayoutId}_${lightLayoutId}_${objectLayoutId}_${materialLayoutId}_cm_${shaderContext.colorManagement.mode}_enc_${shaderContext.encodeOutput ? 1 : 0}`;
    const cached = this._cache.get(key);
    if (cached) {
      return cached.pipeline;
    }

    const mat = material as AbstractMeshMaterial;
    const cullMode = mat.side === MESH_MATERIAL_SIDE.FRONT
      ? CULL_MODE.BACK
      : mat.side === MESH_MATERIAL_SIDE.BACK
        ? CULL_MODE.FRONT
        : CULL_MODE.NONE;

    const layoutKey = `${cameraLayoutId}_${lightLayoutId}_${objectLayoutId}_${materialLayoutId}`;

    let pipelineLayoutRes = this._layoutCache.get(layoutKey);
    if (!pipelineLayoutRes) {
      pipelineLayoutRes = new GPUPipelineLayoutResource({
        bindGroupLayouts: [
          cameraLayout,
          lightLayout,
          objectLayout,
          materialLayout
        ]
      });
      this._layoutCache.set(layoutKey, pipelineLayoutRes);
    }

    const shader = getGPUDevice().createShaderModule({ code: material.getShaderCode(geometry, shaderContext) });
    const primitive = this.getPrimitive(material.topology, cullMode);
    const desc: GPURenderPipelineDescriptor = {
      layout: pipelineLayoutRes.layout,
      vertex: {
        module: shader,
        entryPoint: "vertexMain",
        buffers: geometry.getVertexBufferLayouts()
      },
      fragment: {
        module: shader,
        entryPoint: "fragmentMain",
        targets: [{
          format,
          blend: material.blend ? resolveBlendState(material.blendMode) : undefined,
          // colorWrite=false → writeMask 0（模板 mask 趟只写深度/模板）
          writeMask: resolveColorWriteMask(material)
        }]
      },
      depthStencil: resolveDepthStencilState(material, depthOpts),
      primitive: primitive,
      multisample: { count: sampleCount }
    };

    try {
      const pipelineRes = new GPURenderPipelineResource(desc);
      this._cache.set(key, pipelineRes);
      return pipelineRes.pipeline;
    } catch (e) {
      console.error("创建渲染管线失败：", e);
      return null;
    }
  }

  private getPrimitive(topology: TOPOLOGY, cullMode: GPUCullMode): GPUPrimitiveState {
    const primitive: GPUPrimitiveState = {
      topology: topology,
      cullMode: cullMode
    };
    switch (topology) {
      case TOPOLOGY.POINT_LIST:
        primitive.cullMode = 'none';
        break;
      case TOPOLOGY.TRIANGLE_LIST:
        break;
    }
    return primitive;
  }

  /**
   * 显式失效某个材质相关的管线（材质特征签名变化但 key 无法覆盖时使用）。
   * 会同时释放对应的管线资源，避免泄漏。
   */
  public invalidateMaterial(materialId: string): void {
    const marker = `_${materialId}_`;
    for (const [key, res] of Array.from(this._cache)) {
      if (key.includes(marker)) {
        ResourceManager.instance.release(res);
        this._cache.delete(key);
      }
    }
  }

  public destroy(): void {
    for (const res of this._cache.values()) {
      ResourceManager.instance.release(res);
    }
    for (const res of this._layoutCache.values()) {
      ResourceManager.instance.release(res);
    }
    this._cache.clear();
    this._layoutCache.clear();
  }

}