import { RenderableGeometry } from '../../geometry/renderable-geometry';
import { AbstractMaterial } from '../../material/abstract-material';
import { Matrix44 } from '../../math/matrix44';
import { ObjectData } from './object-data';

/**
 * 一次绘制的描述（`RenderSystem` 产出 → `RenderCommandQueue` 消费）。
 *
 * 排序口径以队列为准，见 `RenderCommandQueue._compareDrawCommands`：
 * `renderingGroupId` → 混合桶 → `sortOrder` → `viewZ`。
 *
 * 这里**不预计算 `sortKey`**：队列从不读取它（历史遗留死路径），
 * 而每个渲染项每帧构造一个 `bigint` 纯属分配开销。
 */
export interface RenderItem {
    geometry: RenderableGeometry;
    material: AbstractMaterial;
    worldMatrix: Matrix44;
    viewZ: number;
    /** 绘制顺序 = 组件 renderOrder + 材质 renderOrder（排序首关键字） */
    sortOrder: number;
    renderingGroupId?: number;
    objectData: ObjectData;
}