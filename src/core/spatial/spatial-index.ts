import { COMPONENT_TYPE } from '../../constant';
import type { GraphicComponent } from '../../graphic/graphic-component';
import type { Frustum } from '../../math/frustum';
import { Ray } from '../../math/ray';
import { Sphere } from '../../math/sphere';
import { Stats } from '../../util/stats';
import type { Entity } from '../entity';
import { RENDER_STATS_TYPE } from '../render/render-stats';
import type { Scene } from '../scene';
import { OctreeNode, SpatialEntry, SpatialRayHit } from './octree';
import { writeComponentWorldSphere } from './world-bounds';

/**
 * 空间索引创建选项（单元格尺寸、最大深度等）。
 * @group 空间
 */
export interface SpatialIndexOptions {
    /** 最大深度（默认 6） */
    maxDepth?: number;
    /** 叶子节点容量（默认 8） */
    maxItemsPerNode?: number;
    /** 最小节点尺寸（默认 0.01，世界单位） */
    minNodeSize?: number;
    /**
     * 是否每帧按 `transform.worldVersion` 增量重挂移动物体（默认 `true`）。
     * 关闭后索引只保证**静态集合**正确，移动物体请自行 `rebuild()`。
     */
    trackMoving?: boolean;
    /** 参与索引的组件类型（默认 MESH / INSTANCED_MESH / LOD_MESH） */
    componentTypes?: COMPONENT_TYPE[];
}

/**
 * 空间索引统计（节点数 / 条目数 / 重建与查询次数等）。
 * @group 空间
 */
export interface SpatialIndexStats {
    nodes: number;
    entries: number;
    lastRebuildFrame: number;
    lastRefreshMs: number;
}

/** 默认索引范围（Points / 线段 / 粒子不入索引） */
const DEFAULT_COMPONENT_TYPES: COMPONENT_TYPE[] = [
    COMPONENT_TYPE.MESH,
    COMPONENT_TYPE.INSTANCED_MESH,
    COMPONENT_TYPE.LOD_MESH,
];

const _worldSphere = new Sphere(0, 0, 0, 1);

function now(): number {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/**
 * 场景空间索引：**opt-in** 的查询加速器。
 *
 * 关键约束：
 *  - 条目包围体口径与 `RenderSystem` 的剔除**逐字一致**（球），因此
 *    `queryFrustum` 的结果集与"线性扫描 + 球剔除"**完全相同**，索引只影响耗时；
 *  - **不替代**剔除的最终判定（`Geometry.frustumContainsSphere` 仍是唯一裁决者）；
 *  - 结构变化（`scene.revision`）触发全量重建；移动物体按 `worldVersion` 增量重挂；
 *    若物体移出根节点范围，退化为一次全量重建（避免"索引里存在但查不到"）。
 */
export class SpatialIndex {
    private readonly _scene: Scene;
    private readonly _maxDepth: number;
    private readonly _maxItemsPerNode: number;
    private readonly _minNodeSize: number;
    private readonly _trackMoving: boolean;
    private readonly _componentTypes: COMPONENT_TYPE[];

    private _entries: SpatialEntry[] = [];
    private _root: OctreeNode | null = null;
    private _builtRevision = -1;
    private _lastRefreshFrame = -1;
    private _lastRebuildFrame = -1;
    private _lastRefreshMs = 0;
    private _destroyed = false;

    private readonly _entryScratch: SpatialEntry[] = [];
    private readonly _rayScratch: SpatialRayHit[] = [];

    constructor(scene: Scene, options: SpatialIndexOptions = {}) {
        this._scene = scene;
        this._maxDepth = Math.max(1, Math.floor(options.maxDepth ?? 6));
        this._maxItemsPerNode = Math.max(1, Math.floor(options.maxItemsPerNode ?? 8));
        this._minNodeSize = Math.max(0, options.minNodeSize ?? 0.01);
        this._trackMoving = options.trackMoving !== false;
        this._componentTypes = (options.componentTypes ?? DEFAULT_COMPONENT_TYPES).slice();
        this.rebuild();
    }

    // ---------- 构建 / 刷新 ----------

    public rebuild(): void {
        if (this._destroyed) return;
        const started = now();

        this._entries.length = 0;
        const roots = this._scene.rootEntities;
        for (let i = 0; i < roots.length; i++) this._collect(roots[i]);

        this._root = this._buildRoot();
        const root = this._root;
        for (let i = 0; i < this._entries.length; i++) {
            root.insert(this._entries[i], this._maxDepth, this._maxItemsPerNode, this._minNodeSize);
        }

        this._builtRevision = this._scene.revision;
        this._lastRebuildFrame = this._scene.revision;
        this._lastRefreshMs = now() - started;
        Stats.frameAccumulate(RENDER_STATS_TYPE.SPATIAL_REBUILD_COUNT);
    }

    /**
     * 每帧刷新一次（`Engine` 会调用；同一帧重复调用是幂等的）。
     *
     * @param frameId 引擎帧号；传入时可避免同一帧被多个视口重复刷新
     */
    public refresh(frameId?: number): void {
        if (this._destroyed) return;
        if (frameId !== undefined) {
            if (this._lastRefreshFrame === frameId) return;
            this._lastRefreshFrame = frameId;
        }

        if (this._builtRevision !== this._scene.revision) {
            this.rebuild();
            return;
        }
        if (!this._trackMoving) return;

        const started = now();
        let needsRebuild = false;
        for (let i = 0; i < this._entries.length; i++) {
            const entry = this._entries[i];
            const transform = entry.entity.transformComponent;
            if (!transform || transform.worldVersion === entry.worldVersion) continue;
            if (!this._rehangEntry(entry)) needsRebuild = true;
        }
        if (needsRebuild) {
            this.rebuild();
            return;
        }
        this._lastRefreshMs = now() - started;
    }

    // ---------- 查询（结果口径 = 线性扫描 + 同级判定） ----------

    public queryFrustum(frustum: Frustum, out: GraphicComponent[]): GraphicComponent[] {
        this._ensureFresh();
        const hits = this._entryScratch;
        hits.length = 0;
        this._root?.queryFrustum(frustum, hits);

        out.length = 0;
        for (let i = 0; i < hits.length; i++) out.push(hits[i].component);
        Stats.frameAccumulate(RENDER_STATS_TYPE.SPATIAL_QUERY_CANDIDATES, out.length);
        return out;
    }

    public querySphere(
        cx: number, cy: number, cz: number, radius: number,
        out: GraphicComponent[]
    ): GraphicComponent[] {
        this._ensureFresh();
        const hits = this._entryScratch;
        hits.length = 0;
        this._root?.querySphere(cx, cy, cz, radius, hits);

        out.length = 0;
        for (let i = 0; i < hits.length; i++) out.push(hits[i].component);
        Stats.frameAccumulate(RENDER_STATS_TYPE.SPATIAL_QUERY_CANDIDATES, out.length);
        return out;
    }

    public queryAabb(
        minX: number, minY: number, minZ: number,
        maxX: number, maxY: number, maxZ: number,
        out: GraphicComponent[]
    ): GraphicComponent[] {
        this._ensureFresh();
        const hits = this._entryScratch;
        hits.length = 0;
        this._root?.queryAabb(minX, minY, minZ, maxX, maxY, maxZ, hits);

        out.length = 0;
        for (let i = 0; i < hits.length; i++) out.push(hits[i].component);
        Stats.frameAccumulate(RENDER_STATS_TYPE.SPATIAL_QUERY_CANDIDATES, out.length);
        return out;
    }

    /**
     * 射线查询。
     *
     * @remarks
     * 输出按 `distance` **升序**，且 `distance` 是包围盒的**入射距离**——即
     * "该条目内任何可能命中点的距离下界"（见 `rayAabbRange` 的入射语义）。
     * `Raycaster` 依赖这两条性质做提前终止：一旦下界超过当前最近命中，
     * 后续候选必然更远，可以直接 `break`。因此**不得**把输出改成"出射距离"或"未排序"。
     * @param ray 射线（世界空间）
     * @param out 输出数组（先清空再填充）
     */
    public raycast(ray: Ray, out: { component: GraphicComponent; distance: number }[]): void {
        this._ensureFresh();
        const hits = this._rayScratch;
        hits.length = 0;
        this._root?.raycast(ray, hits);
        hits.sort((a, b) => a.distance - b.distance);

        out.length = 0;
        for (let i = 0; i < hits.length; i++) {
            out.push({ component: hits[i].entry.component, distance: hits[i].distance });
        }
    }

    public get stats(): SpatialIndexStats {
        return {
            nodes: this._root ? this._root.countNodes() : 0,
            entries: this._entries.length,
            lastRebuildFrame: this._lastRebuildFrame,
            lastRefreshMs: this._lastRefreshMs,
        };
    }

    public destroy(): void {
        this._destroyed = true;
        this._entries.length = 0;
        this._entryScratch.length = 0;
        this._rayScratch.length = 0;
        this._root = null;
        this._builtRevision = -1;
    }

    // ---------- 内部 ----------

    private _ensureFresh(): void {
        if (this._builtRevision !== this._scene.revision) this.rebuild();
    }

    private _collect(entity: Entity): void {
        if (!entity.enabled) return;

        for (let c = 0; c < this._componentTypes.length; c++) {
            const component = entity.getComponent<GraphicComponent>(this._componentTypes[c]);
            if (component && component.enabled) this._entries.push(this._createEntry(component, entity));
        }

        const children = entity.children;
        for (let i = 0; i < children.length; i++) this._collect(children[i]);
    }

    private _createEntry(component: GraphicComponent, entity: Entity): SpatialEntry {
        const entry: SpatialEntry = {
            component,
            entity,
            cx: 0, cy: 0, cz: 0, radius: 0,
            minX: 0, minY: 0, minZ: 0, maxX: 0, maxY: 0, maxZ: 0,
            worldVersion: entity.transformComponent.worldVersion,
            node: null,
        };
        this._writeBounds(entry);
        return entry;
    }

    /** 计算世界空间包围体（球与剔除口径一致；AABB 由球推出，保守） */
    private _writeBounds(entry: SpatialEntry): void {
        const transform = entry.entity.transformComponent;
        writeComponentWorldSphere(entry.component, _worldSphere);
        const elements = _worldSphere.elements;

        entry.cx = elements[0];
        entry.cy = elements[1];
        entry.cz = elements[2];
        entry.radius = elements[3];

        entry.minX = entry.cx - entry.radius;
        entry.minY = entry.cy - entry.radius;
        entry.minZ = entry.cz - entry.radius;
        entry.maxX = entry.cx + entry.radius;
        entry.maxY = entry.cy + entry.radius;
        entry.maxZ = entry.cz + entry.radius;

        entry.worldVersion = transform.worldVersion;
    }

    /** 重算包围体并重挂；返回 `false` 表示已移出根节点范围（需全量重建） */
    private _rehangEntry(entry: SpatialEntry): boolean {
        this._root?.remove(entry);
        this._writeBounds(entry);
        if (!this._root || !this._insideRoot(entry)) return false;
        this._root.insert(entry, this._maxDepth, this._maxItemsPerNode, this._minNodeSize);
        return true;
    }

    private _insideRoot(entry: SpatialEntry): boolean {
        const root = this._root!;
        return entry.minX >= root.minX && entry.maxX <= root.minX + root.size
            && entry.minY >= root.minY && entry.maxY <= root.minY + root.size
            && entry.minZ >= root.minZ && entry.maxZ <= root.minZ + root.size;
    }

    /** 根节点：覆盖全部条目的立方体；空场景给一个单位立方体 */
    private _buildRoot(): OctreeNode {
        const entries = this._entries;
        if (entries.length === 0) return new OctreeNode(-0.5, -0.5, -0.5, 1, 0);

        let minX = Infinity, minY = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (entry.minX < minX) minX = entry.minX;
            if (entry.minY < minY) minY = entry.minY;
            if (entry.minZ < minZ) minZ = entry.minZ;
            if (entry.maxX > maxX) maxX = entry.maxX;
            if (entry.maxY > maxY) maxY = entry.maxY;
            if (entry.maxZ > maxZ) maxZ = entry.maxZ;
        }

        const size = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.01) * 1.001;
        return new OctreeNode(minX, minY, minZ, size, 0);
    }
}
