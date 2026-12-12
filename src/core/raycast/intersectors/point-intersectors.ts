import { POINT_SIZE_MODE } from '../../../constant';
import { rayPointAt, raySphereAt } from '../../../math/ray-intersect';
import { Vector3 } from '../../../math/vector3';
import { Stats } from '../../../util/stats';
import { RENDER_STATS_TYPE } from '../../render/render-stats';
import type { RayHit } from '../ray-hit';
import type { RayIntersectContext, RayIntersector } from '../ray-intersector';
import { DEFAULT_POINT_RADIUS } from '../raycast-options';
import { readVertexWorld, resolveHitRadius, toWorld } from './intersect-utils';
import type { IndexedSource, InstancePointSource } from './intersect-utils';

/**
 * `POINT_LIST` 相交器：把每个顶点当作半径可配的球判定。
 *
 * @remarks
 * 原始点（`BasePointsGeometry`）没有逐顶点尺寸属性，命中半径取选项或屏幕换算；
 * 顶点变换到世界空间，保证非均匀缩放下半径仍是世界单位。
 * @group 空间
 */
export class PointListIntersector implements RayIntersector {

    public readonly name = 'point-list';

    private readonly _world = new Vector3();

    public intersect(ctx: RayIntersectContext, out: RayHit): number {
        const positions = ctx.geometry.positions;
        if (!positions) return -1;

        const vertexCount = Math.floor(positions.length / 3);
        if (vertexCount < 1) return -1;

        const indices = (ctx.geometry as unknown as IndexedSource).indices;
        const count = indices ? indices.length : vertexCount;
        const world = this._world;

        let bestT = -1;
        let bestIndex = -1;

        for (let i = 0; i < count; i++) {
            const vertexIndex = indices ? indices[i] : i;
            readVertexWorld(ctx, positions, vertexIndex, world);

            const radius = resolveHitRadius(
                ctx, ctx.options.pointRadius, world.x, world.y, world.z, DEFAULT_POINT_RADIUS
            );
            if (!(radius > 0)) continue;

            Stats.frameAccumulate(RENDER_STATS_TYPE.RAYCAST_PRIMITIVE_TESTS);
            const t = rayPointAt(ctx.worldRay, world.x, world.y, world.z, radius);
            if (t >= 0 && (bestT < 0 || t < bestT)) {
                bestT = t;
                bestIndex = vertexIndex;
            }
        }

        if (bestT < 0) return -1;

        out.distance = bestT;
        out.primitiveIndex = bestIndex;
        out.normal = undefined;
        ctx.worldRay.getPointAt(bestT, out.point);
        return bestT;
    }
}

/** 点材质里与视觉尺寸相关的字段（结构类型探测，避免依赖具体材质类） */
interface PointSizeSource {
    readonly pointSize?: number;
    readonly sizeMode?: POINT_SIZE_MODE;
}

/**
 * billboard 点相交器（`PointsGeometry`：每实例一个面向相机的四边形）。
 *
 * @remarks
 * 与 `shader/points/vertex.wgsl` 采用**同一套尺寸公式**，做到"所见即所得"：
 *
 * ```
 * size = pointSize × instanceSize
 * if (sizeMode === PERSPECTIVE) size /= distance(camera, center)
 * radius = size × 0.5 × √2      // 外接圆，覆盖四边形四个角
 * ```
 *
 * 判定在世界空间完成（着色器也是在世界空间做 `right/up` 偏移），因此对任意缩放都正确。
 * 返回的 `instanceIndex` / `primitiveIndex` 均为点序号。
 * @group 空间
 */
export class BillboardPointIntersector implements RayIntersector {

    public readonly name = 'billboard-point';

    private readonly _local = new Vector3();
    private readonly _world = new Vector3();
    private readonly _cameraPosition = new Vector3();

    public intersect(ctx: RayIntersectContext, out: RayHit): number {
        const candidate = ctx.geometry as unknown as Partial<InstancePointSource>;
        if (typeof candidate.getInstancePositionAt !== 'function') return -1;
        if (typeof candidate.getInstanceSizeAt !== 'function') return -1;
        const source = candidate as InstancePointSource;

        const count = ctx.geometry.instanceCount | 0;
        if (count <= 0) return -1;

        const material = ctx.material as unknown as PointSizeSource;
        const baseSize = material.pointSize ?? 1;
        const perspectiveMode = material.sizeMode === POINT_SIZE_MODE.PERSPECTIVE;

        // 相机位置用于复刻着色器的 1/dist；缺屏幕上下文时退化用射线起点（近平面点）
        let camX = ctx.worldRay.origin.x;
        let camY = ctx.worldRay.origin.y;
        let camZ = ctx.worldRay.origin.z;
        const screen = ctx.options.screen;
        if (screen) {
            const view = screen.camera.inverseViewMatrix.elements;
            camX = view[12]; camY = view[13]; camZ = view[14];
        }

        const local = this._local;
        const world = this._world;

        let bestT = -1;
        let bestIndex = -1;

        for (let i = 0; i < count; i++) {
            if (!source.getInstancePositionAt(i, local)) continue;
            toWorld(ctx, local, world);

            let size = baseSize * source.getInstanceSizeAt(i);
            if (perspectiveMode) {
                const dx = world.x - camX;
                const dy = world.y - camY;
                const dz = world.z - camZ;
                const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
                size = distance > 1e-6 ? size / distance : 0;
            }

            const radius = size * 0.5 * Math.SQRT2;
            if (!(radius > 0)) continue;

            Stats.frameAccumulate(RENDER_STATS_TYPE.RAYCAST_PRIMITIVE_TESTS);
            const t = raySphereAt(ctx.worldRay, world.x, world.y, world.z, radius);
            if (t >= 0 && (bestT < 0 || t < bestT)) {
                bestT = t;
                bestIndex = i;
            }
        }

        if (bestT < 0) return -1;

        out.distance = bestT;
        out.instanceIndex = bestIndex;
        out.primitiveIndex = bestIndex;
        out.normal = undefined;
        ctx.worldRay.getPointAt(bestT, out.point);
        return bestT;
    }
}
