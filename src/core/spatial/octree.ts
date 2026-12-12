import type { GraphicComponent } from '../../graphic/graphic-component';
import { Frustum } from '../../math/frustum';
import { Geometry } from '../../math/geometry';
import * as Algebra from '../../math/algebra';
import { Ray } from '../../math/ray';
import { rayAabbRange } from '../../math/ray-intersect';
import { Sphere } from '../../math/sphere';
import type { Entity } from '../entity';

/**
 * 空间索引条目：一个可渲染组件 + 它的**世界空间**包围体。
 *
 * 包围体口径必须与 `RenderSystem` 的剔除**逐字一致**：
 * `worldSphere = transformSphereByMat44(component.localBoundingSphere, transform.worldMatrix)`。
 * @group 空间
 */
export interface SpatialEntry {
    component: GraphicComponent;
    entity: Entity;
    /** 世界空间包围球 */
    cx: number;
    cy: number;
    cz: number;
    radius: number;
    /** 世界空间 AABB（射线粗筛用） */
    minX: number;
    minY: number;
    minZ: number;
    maxX: number;
    maxY: number;
    maxZ: number;
    /** 建立/更新时的世界矩阵版本（增量刷新用） */
    worldVersion: number;
    /** 所属叶子节点（`remove` 时 O(1) 定位） */
    node: OctreeNode | null;
}

/**
 * 射线查询结果（`distance` 为 AABB 粗命中距离）。
 * @group 空间
 */
export interface SpatialRayHit {
    entry: SpatialEntry;
    distance: number;
}

const SQRT3_HALF = Math.sqrt(3) * 0.5;
const _nodeSphere = new Sphere(0, 0, 0, 1);

/**
 * 松散八叉树节点（立方体区域：`min + size`）。
 *
 * 设计取舍：
 *  - 条目按**包围球中心**归属单个子节点（松散），不做跨节点复制 → 查询可能返回少量
 *    其实在节点外的条目，但**绝不会漏**（保守）；
 *  - `remove` 不折叠空节点：折叠会让"移动物体频繁进出"变成反复 split/merge，
 *    对每帧刷新的场景反而更慢；
 *  - 节点级测试用**外接球**（`size·√3/2`），比 AABB 测试更保守但更便宜。
 * @group 空间
 */
export class OctreeNode {
    /** 立方体区域最小角 X。 */
    public readonly minX: number;
    /** 立方体区域最小角 Y。 */
    public readonly minY: number;
    /** 立方体区域最小角 Z。 */
    public readonly minZ: number;
    /** 区域边长。 */
    public readonly size: number;
    /** 节点深度（根为 0）。 */
    public readonly depth: number;

    /** 子节点（8 个）；`null` 表示叶子。 */
    public children: OctreeNode[] | null = null;
    /** 本节点持有的条目（仅叶子存条目）。 */
    public entries: SpatialEntry[] = [];

    /**
     * @param minX 区域最小角 X
     * @param minY 区域最小角 Y
     * @param minZ 区域最小角 Z
     * @param size 区域边长
     * @param depth 节点深度（根为 0）
     */
    constructor(minX: number, minY: number, minZ: number, size: number, depth: number) {
        this.minX = minX;
        this.minY = minY;
        this.minZ = minZ;
        this.size = size;
        this.depth = depth;
    }

    /** 区域中心 X。 */
    public get centerX(): number { return this.minX + this.size * 0.5; }
    /** 区域中心 Y。 */
    public get centerY(): number { return this.minY + this.size * 0.5; }
    /** 区域中心 Z。 */
    public get centerZ(): number { return this.minZ + this.size * 0.5; }

    /**
     * 插入条目：按包围球中心下沉到合适子节点；超容量且未达限制时分裂。
     * @param entry 条目
     * @param maxDepth 最大深度
     * @param maxItems 叶子最大条目数（超过则尝试分裂）
     * @param minNodeSize 最小节点边长（小于则不继续分裂）
     */
    public insert(entry: SpatialEntry, maxDepth: number, maxItems: number, minNodeSize: number): void {
        if (this.children) {
            this.children[this._octant(entry.cx, entry.cy, entry.cz)]
                .insert(entry, maxDepth, maxItems, minNodeSize);
            return;
        }

        entry.node = this;
        this.entries.push(entry);

        if (this.entries.length > maxItems
            && this.depth < maxDepth
            && this.size * 0.5 >= minNodeSize) {
            this._split(maxDepth, maxItems, minNodeSize);
        }
    }

    /**
     * 移除条目（借助 `entry.node` O(1) 定位，不折叠空节点）。
     * @param entry 条目
     * @returns 是否成功移除
     */
    public remove(entry: SpatialEntry): boolean {
        const node = entry.node;
        if (!node) return false;
        const index = node.entries.indexOf(entry);
        if (index === -1) return false;
        node.entries.splice(index, 1);
        entry.node = null;
        return true;
    }

    /** 按点相对中心计算八分体索引（位掩码 x=1 / y=2 / z=4）。 */
    private _octant(cx: number, cy: number, cz: number): number {
        let octant = 0;
        if (cx >= this.centerX) octant |= 1;
        if (cy >= this.centerY) octant |= 2;
        if (cz >= this.centerZ) octant |= 4;
        return octant;
    }

    /** 分裂为 8 个子节点并把现有条目重新分配下去。 */
    private _split(maxDepth: number, maxItems: number, minNodeSize: number): void {
        const half = this.size * 0.5;
        const children: OctreeNode[] = new Array(8);
        for (let i = 0; i < 8; i++) {
            children[i] = new OctreeNode(
                this.minX + ((i & 1) ? half : 0),
                this.minY + ((i & 2) ? half : 0),
                this.minZ + ((i & 4) ? half : 0),
                half,
                this.depth + 1
            );
        }
        this.children = children;

        const pending = this.entries;
        this.entries = [];
        for (let i = 0; i < pending.length; i++) {
            const entry = pending[i];
            entry.node = null;
            children[this._octant(entry.cx, entry.cy, entry.cz)]
                .insert(entry, maxDepth, maxItems, minNodeSize);
        }
    }

    // ---------- 查询 ----------

    /**
     * 视锥查询：把可能可见的条目追加到 `out`（保守，不会漏）。
     * @param frustum 视锥
     * @param out 输出数组
     */
    public queryFrustum(frustum: Frustum, out: SpatialEntry[]): void {
        if (!this._intersectsFrustum(frustum, this.size * SQRT3_HALF)) return;

        const entries = this.entries;
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            Algebra.Set4(_nodeSphere, entry.cx, entry.cy, entry.cz, entry.radius);
            if (Geometry.frustumContainsSphere(frustum, _nodeSphere)) out.push(entry);
        }

        const children = this.children;
        if (!children) return;
        for (let i = 0; i < 8; i++) children[i].queryFrustum(frustum, out);
    }

    /**
     * 球范围查询：把与查询球相交的条目追加到 `out`。
     * @param cx 查询球心 X
     * @param cy 查询球心 Y
     * @param cz 查询球心 Z
     * @param radius 查询半径
     * @param out 输出数组
     */
    public querySphere(cx: number, cy: number, cz: number, radius: number, out: SpatialEntry[]): void {
        const dx = cx - this.centerX;
        const dy = cy - this.centerY;
        const dz = cz - this.centerZ;
        const reach = radius + this.size * SQRT3_HALF;
        if (dx * dx + dy * dy + dz * dz > reach * reach) return;

        const entries = this.entries;
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            const ex = entry.cx - cx;
            const ey = entry.cy - cy;
            const ez = entry.cz - cz;
            const entryReach = radius + entry.radius;
            if (ex * ex + ey * ey + ez * ez <= entryReach * entryReach) out.push(entry);
        }

        const children = this.children;
        if (!children) return;
        for (let i = 0; i < 8; i++) children[i].querySphere(cx, cy, cz, radius, out);
    }

    /**
     * AABB 范围查询：把与查询盒相交的条目追加到 `out`。
     * @param minX 查询盒最小 X
     * @param minY 查询盒最小 Y
     * @param minZ 查询盒最小 Z
     * @param maxX 查询盒最大 X
     * @param maxY 查询盒最大 Y
     * @param maxZ 查询盒最大 Z
     * @param out 输出数组
     */
    public queryAabb(
        minX: number, minY: number, minZ: number,
        maxX: number, maxY: number, maxZ: number,
        out: SpatialEntry[]
    ): void {
        if (this.minX > maxX || this.minX + this.size < minX
            || this.minY > maxY || this.minY + this.size < minY
            || this.minZ > maxZ || this.minZ + this.size < minZ) {
            return;
        }

        const entries = this.entries;
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (entry.minX > maxX || entry.maxX < minX
                || entry.minY > maxY || entry.maxY < minY
                || entry.minZ > maxZ || entry.maxZ < minZ) continue;
            out.push(entry);
        }

        const children = this.children;
        if (!children) return;
        for (let i = 0; i < 8; i++) children[i].queryAabb(minX, minY, minZ, maxX, maxY, maxZ, out);
    }

    /**
     * 射线查询：把与 AABB 粗命中的条目（含距离）追加到 `out`。
     * @param ray 射线
     * @param out 输出数组
     */
    public raycast(ray: Ray, out: SpatialRayHit[]): void {
        const nodeHit = rayAabbRange(
            ray,
            this.minX, this.minY, this.minZ,
            this.minX + this.size, this.minY + this.size, this.minZ + this.size
        );
        if (nodeHit < 0) return;

        const entries = this.entries;
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            const hit = rayAabbRange(
                ray,
                entry.minX, entry.minY, entry.minZ,
                entry.maxX, entry.maxY, entry.maxZ
            );
            if (hit >= 0) out.push({ entry, distance: hit });
        }

        const children = this.children;
        if (!children) return;
        for (let i = 0; i < 8; i++) children[i].raycast(ray, out);
    }

    /** 用外接球做节点级视锥相交测试。 */
    private _intersectsFrustum(frustum: Frustum, radius: number): boolean {
        Algebra.Set4(_nodeSphere, this.centerX, this.centerY, this.centerZ, radius);
        return Geometry.frustumContainsSphere(frustum, _nodeSphere);
    }

    /** 节点总数（诊断用） */
    public countNodes(): number {
        let total = 1;
        const children = this.children;
        if (children) {
            for (let i = 0; i < 8; i++) total += children[i].countNodes();
        }
        return total;
    }
}
