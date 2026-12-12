import * as Algebra from '../../../math/algebra';
import type { Vector3 } from '../../../math/vector3';
import { SCREEN_RADIUS_PIXELS } from '../raycast-options';
import type { RayIntersectContext } from '../ray-intersector';

/**
 * 把模型空间顶点变换到世界空间。
 *
 * @remarks
 * 线 / 点 / billboard 的命中半径是**世界单位**（WebGPU 线宽固定 1px、点精灵按像素绘制），
 * 因此这三类图元在世界空间判定；三角网格顶点数量大，仍在模型空间判定以省下逐顶点变换。
 * @param ctx 相交上下文
 * @param local 模型空间坐标
 * @param out 输出世界坐标
 * @returns 写入后的 `out`
 */
export function toWorld(ctx: RayIntersectContext, local: Vector3, out: Vector3): Vector3 {
    return Algebra.TransformVecByMat44(local, ctx.worldMatrix, out);
}

/**
 * 从顶点缓冲读出一个顶点并变换到世界空间。
 * @param ctx 相交上下文
 * @param positions 顶点位置缓冲
 * @param vertexIndex 顶点下标（第几个顶点，不是分量下标）
 * @param out 输出世界坐标
 * @returns 写入后的 `out`
 */
export function readVertexWorld(
    ctx: RayIntersectContext,
    positions: Float32Array,
    vertexIndex: number,
    out: Vector3
): Vector3 {
    const offset = vertexIndex * 3;
    const x = positions[offset];
    const y = positions[offset + 1];
    const z = positions[offset + 2];
    const e = ctx.worldMatrix.elements;
    // 与 TransformVecByMat44 等价的就地展开（避免为逐顶点构造临时向量）
    out.x = x * e[0] + y * e[4] + z * e[8] + e[12];
    out.y = x * e[1] + y * e[5] + z * e[9] + e[13];
    out.z = x * e[2] + y * e[6] + z * e[10] + e[14];
    return out;
}

/**
 * 解析世界单位的命中半径。
 *
 * @remarks
 * 优先级：显式选项 > 屏幕空间换算（按到射线起点的距离取 `worldPerPixelAt`）> 世界单位兜底值。
 * 屏幕空间换算用射线起点（相机近平面上的点）到图元的距离近似"视图深度"，误差不超过近平面距离。
 * @param ctx 相交上下文
 * @param explicit 选项中的显式半径（`lineRadius` / `pointRadius`）
 * @param worldX 图元参考点世界 X
 * @param worldY 图元参考点世界 Y
 * @param worldZ 图元参考点世界 Z
 * @param fallback 无屏幕上下文时的世界单位半径
 * @returns 命中半径（世界单位）
 */
export function resolveHitRadius(
    ctx: RayIntersectContext,
    explicit: number | undefined,
    worldX: number,
    worldY: number,
    worldZ: number,
    fallback: number
): number {
    if (explicit !== undefined) return explicit;

    const screen = ctx.options.screen;
    if (screen && screen.pixelHeight > 0) {
        const origin = ctx.worldRay.origin;
        const dx = worldX - origin.x;
        const dy = worldY - origin.y;
        const dz = worldZ - origin.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const worldPerPixel = screen.camera.worldPerPixelAt(distance, screen.pixelHeight);
        if (worldPerPixel > 0) return worldPerPixel * SCREEN_RADIUS_PIXELS;
    }

    return fallback;
}

/** 结构性读取几何体的索引缓冲（非索引几何体为 `undefined`） */
export interface IndexedSource {
    readonly indices?: Uint16Array | Uint32Array;
}

/**
 * 结构性读取点的实例数据（`PointsGeometry` 提供）。
 *
 * @remarks
 * 用结构类型探测而非 `instanceof`，使自定义点几何体只要实现这两个访问器即可复用
 * `BillboardPointIntersector`。
 */
export interface InstancePointSource {
    readonly instanceCount: number;
    getInstancePositionAt(index: number, out: Vector3): boolean;
    getInstanceSizeAt(index: number): number;
}
