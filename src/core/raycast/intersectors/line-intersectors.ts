import { raySegmentAt } from '../../../math/ray-intersect';
import { Vector3 } from '../../../math/vector3';
import { Stats } from '../../../util/stats';
import { RENDER_STATS_TYPE } from '../../render/render-stats';
import type { RayHit } from '../ray-hit';
import type { RayIntersectContext, RayIntersector } from '../ray-intersector';
import { DEFAULT_LINE_RADIUS } from '../raycast-options';
import { readVertexWorld, resolveHitRadius } from './intersect-utils';
import type { IndexedSource } from './intersect-utils';

/**
 * 线段相交器的公共实现（判定在**世界空间**执行）。
 *
 * @remarks
 * 线宽在 WebGPU 中固定 1px，命中半径必须是**世界单位**且随距离变化，
 * 因此这里把每段端点变换到世界空间后用 `raySegmentAt` 判定；
 * 线段数量远少于三角形，逐顶点变换的代价可以接受，换来的是任意缩放下半径语义都正确。
 *
 * `t` 由世界空间射线得到，与三角网格口径一致，可直接与其他命中比较距离。
 */
abstract class SegmentIntersectorBase implements RayIntersector {

    public abstract readonly name: string;

    /** 线段索引步长：`LINE_LIST` 为 2，`LINE_STRIP` 为 1 */
    protected abstract step(): number;

    private readonly _a = new Vector3();
    private readonly _b = new Vector3();

    public intersect(ctx: RayIntersectContext, out: RayHit): number {
        const positions = ctx.geometry.positions;
        if (!positions) return -1;

        const vertexCount = Math.floor(positions.length / 3);
        if (vertexCount < 2) return -1;

        const indices = (ctx.geometry as unknown as IndexedSource).indices;
        const indexCount = indices ? indices.length : vertexCount;
        const step = this.step();

        const a = this._a;
        const b = this._b;

        let bestT = -1;
        let bestIndex = -1;

        for (let i = 0; i + 1 < indexCount; i += step) {
            readVertexWorld(ctx, positions, indices ? indices[i] : i, a);
            readVertexWorld(ctx, positions, indices ? indices[i + 1] : i + 1, b);

            const radius = resolveHitRadius(
                ctx,
                ctx.options.lineRadius,
                (a.x + b.x) * 0.5,
                (a.y + b.y) * 0.5,
                (a.z + b.z) * 0.5,
                DEFAULT_LINE_RADIUS
            );
            if (!(radius > 0)) continue;

            Stats.frameAccumulate(RENDER_STATS_TYPE.RAYCAST_PRIMITIVE_TESTS);
            const t = raySegmentAt(ctx.worldRay, a.x, a.y, a.z, b.x, b.y, b.z, radius);
            if (t >= 0 && (bestT < 0 || t < bestT)) {
                bestT = t;
                bestIndex = i;
            }
        }

        if (bestT < 0) return -1;

        out.distance = bestT;
        out.primitiveIndex = Math.floor(bestIndex / step);
        out.normal = undefined;
        ctx.worldRay.getPointAt(bestT, out.point);
        return bestT;
    }
}

/**
 * `LINE_LIST` 相交器：每 2 个索引（或顶点）构成一条独立线段。
 * @group 空间
 */
export class LineListIntersector extends SegmentIntersectorBase {
    public readonly name = 'line-list';
    protected step(): number { return 2; }
}

/**
 * `LINE_STRIP` 相交器：相邻顶点 `(i, i+1)` 构成线段。
 * @group 空间
 */
export class LineStripIntersector extends SegmentIntersectorBase {
    public readonly name = 'line-strip';
    protected step(): number { return 1; }
}
