import { GraphicComponent } from '../../graphic/graphic-component';
import type { Ray } from '../../math/ray';
import type { Entity } from '../entity';
import type { Scene } from '../scene';

/**
 * 粗相位候选。
 *
 * @remarks
 * `distance` 必须是"该候选任何可能命中距离的**下界**"：
 *  - 空间索引路径取包围盒入口距离（`rayAabbRange` 的入射语义）；
 *  - 线性遍历路径没有该信息，统一给 `0`（下界恒成立，但无法据此提前终止）。
 */
export interface BroadPhaseCandidate {
    /** 候选图形组件 */
    component: GraphicComponent;
    /** 命中距离下界（无信息时为 0） */
    distance: number;
}

/**
 * 射线候选提供者（策略对象）。
 *
 * @remarks
 * 把"从哪里找候选"与"怎么判定候选"解耦：默认有 `SpatialIndex` 时走索引，
 * 否则线性遍历场景树；也可以注入自建加速结构（BVH 等）。
 * @group 空间
 */
export interface BroadPhase {
    /**
     * 产出的候选是否已按 `distance` 升序排列。
     *
     * 为 `true` 时 `Raycaster` 可在"下界已超过当前最近命中"处直接终止遍历。
     */
    readonly ordered: boolean;
    /**
     * 查询候选。
     * @param ray 世界空间射线
     * @param out 输出数组（调用方负责清空）
     */
    query(ray: Ray, out: BroadPhaseCandidate[]): void;
}

/** 空间索引射线命中（避免依赖 `octree` 的导出类型） */
interface IndexRayHit {
    component: GraphicComponent;
    distance: number;
}

/**
 * 基于 `SpatialIndex` 的粗相位（结果按包围盒入口距离升序）。
 * @group 空间
 */
export class SpatialIndexBroadPhase implements BroadPhase {

    public readonly ordered = true;

    private readonly _scene: Scene;
    private readonly _hits: IndexRayHit[] = [];

    constructor(scene: Scene) {
        this._scene = scene;
    }

    public query(ray: Ray, out: BroadPhaseCandidate[]): void {
        const index = this._scene.spatialIndex;
        if (!index) return;

        const hits = this._hits;
        hits.length = 0;
        index.raycast(ray, hits);

        for (let i = 0; i < hits.length; i++) {
            out.push({ component: hits[i].component, distance: hits[i].distance });
        }
    }
}

/**
 * 线性遍历场景树的粗相位（无空间索引时的兜底路径）。
 *
 * @remarks
 * 按 `entity.enabled` / `entity.pickable` 剪枝整棵子树，
 * 因此"看得见的 gizmo 树"只需在根节点关掉 `pickable` 即可整体跳过遍历。
 * 产出的 `distance` 恒为 0（无下界信息），故 `ordered = false`。
 * @group 空间
 */
export class SceneWalkBroadPhase implements BroadPhase {

    public readonly ordered = false;

    private readonly _scene: Scene;

    constructor(scene: Scene) {
        this._scene = scene;
    }

    public query(_ray: Ray, out: BroadPhaseCandidate[]): void {
        const roots = this._scene.rootEntities;
        for (let i = 0; i < roots.length; i++) {
            this._walk(roots[i], out);
        }
    }

    private _walk(entity: Entity, out: BroadPhaseCandidate[]): void {
        if (!entity.enabled || !entity.pickable) return;

        entity.forEachComponent(component => {
            if (component instanceof GraphicComponent && component.enabled) {
                out.push({ component, distance: 0 });
            }
        });

        const children = entity.children;
        for (let i = 0; i < children.length; i++) {
            this._walk(children[i], out);
        }
    }
}
