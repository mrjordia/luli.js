import { COMPONENT_TYPE, TOPOLOGY } from '../../constant';
import { PointsGeometry } from '../../geometry/points-geometry';
import { BillboardPointIntersector, PointListIntersector } from './intersectors/point-intersectors';
import { LineListIntersector, LineStripIntersector } from './intersectors/line-intersectors';
import { TriangleListIntersector, TriangleStripIntersector } from './intersectors/triangle-intersectors';
import type { IntersectTarget, IntersectorFactory, RayIntersector } from './ray-intersector';

/** 注册项：优先级相同时按注册顺序命中 */
interface RegistryEntry {
    readonly priority: number;
    readonly factory: IntersectorFactory;
}

/** 几何体构造函数（用于按类型注册） */
export type GeometryConstructor = abstract new (...args: never[]) => unknown;

/**
 * 相交器注册表（射线体系的扩展点）。
 *
 * @remarks
 * **为什么用拓扑而不是 `COMPONENT_TYPE` 作主键**：组件类型枚举只是 ECS 的槽位键
 * （`base-line-component` 甚至复用了 `COMPONENT_TYPE.MESH`），无法表达"顶点如何组成图元"；
 * 而 `AbstractMaterial.topology` 是每个材质族都必须实现的抽象成员，且已驱动真实渲染管线，
 * 判定口径与画法因此天然一致。
 *
 * 解析顺序：**组件类型 → 几何构造函数（含原型链）→ 图元拓扑**；
 * 任一层返回非 `null` 即停止，全部未命中由 `Raycaster` 落到包围体兜底。
 *
 * 注册表是**实例级**的（`raycaster.intersectors`），不提供模块级可写单例，
 * 避免多引擎 / 多测试之间互相污染。
 * @group 空间
 */
export class IntersectorRegistry {

    private readonly _byComponent = new Map<COMPONENT_TYPE, RegistryEntry[]>();
    private readonly _byGeometry = new Map<GeometryConstructor, RegistryEntry[]>();
    private readonly _byTopology = new Map<TOPOLOGY, RegistryEntry[]>();

    private _revision = 0;

    /** 变更版本号；`Raycaster` 据此丢弃按组件缓存的解析结果 */
    public get revision(): number {
        return this._revision;
    }

    /**
     * 按图元拓扑注册（最低优先层，覆盖网格 / 线 / 原始点等通用情况）。
     * @param topology 图元拓扑
     * @param factory 相交器工厂
     * @param priority 优先级（越大越先命中，默认 0）
     * @returns 自身，支持链式调用
     */
    public registerByTopology(topology: TOPOLOGY, factory: IntersectorFactory, priority = 0): this {
        this._insert(this._byTopology, topology, { priority, factory });
        return this;
    }

    /**
     * 按几何构造函数注册（优先级高于拓扑；子类沿原型链匹配）。
     * @param ctor 几何体构造函数
     * @param factory 相交器工厂
     * @param priority 优先级（默认 0）
     * @returns 自身，支持链式调用
     */
    public registerByGeometry(ctor: GeometryConstructor, factory: IntersectorFactory, priority = 0): this {
        this._insert(this._byGeometry, ctor, { priority, factory });
        return this;
    }

    /**
     * 按组件类型注册（最高优先层，用于覆盖特定组件的判定方式）。
     * @param type 组件类型
     * @param factory 相交器工厂
     * @param priority 优先级（默认 0）
     * @returns 自身，支持链式调用
     */
    public registerByComponent(type: COMPONENT_TYPE, factory: IntersectorFactory, priority = 0): this {
        this._insert(this._byComponent, type, { priority, factory });
        return this;
    }

    /**
     * 注销按拓扑注册的相交器。
     * @param topology 图元拓扑
     * @param factory 指定则只移除该工厂；省略则清空该键全部注册
     * @returns 自身，支持链式调用
     */
    public unregisterByTopology(topology: TOPOLOGY, factory?: IntersectorFactory): this {
        return this._remove(this._byTopology, topology, factory);
    }

    /**
     * 注销按几何构造函数注册的相交器。
     * @param ctor 几何体构造函数
     * @param factory 指定则只移除该工厂；省略则清空该键全部注册
     * @returns 自身，支持链式调用
     */
    public unregisterByGeometry(ctor: GeometryConstructor, factory?: IntersectorFactory): this {
        return this._remove(this._byGeometry, ctor, factory);
    }

    /**
     * 注销按组件类型注册的相交器。
     * @param type 组件类型
     * @param factory 指定则只移除该工厂；省略则清空该键全部注册
     * @returns 自身，支持链式调用
     */
    public unregisterByComponent(type: COMPONENT_TYPE, factory?: IntersectorFactory): this {
        return this._remove(this._byComponent, type, factory);
    }

    /** 清空全部注册（内置相交器也会被移除） */
    public clear(): this {
        this._byComponent.clear();
        this._byGeometry.clear();
        this._byTopology.clear();
        this._revision++;
        return this;
    }

    /**
     * 解析目标应使用的相交器。
     * @param target 目标描述（组件 + 几何体 + 材质）
     * @returns 相交器；三层均未命中返回 `null`
     */
    public resolve(target: IntersectTarget): RayIntersector | null {
        const componentHit = this._resolveEntries(this._byComponent.get(target.component.type), target);
        if (componentHit) return componentHit;

        let ctor: unknown = target.geometry.constructor;
        let guard = 0;
        while (typeof ctor === 'function' && ctor !== Object && guard++ < 16) {
            const geometryHit = this._resolveEntries(this._byGeometry.get(ctor as GeometryConstructor), target);
            if (geometryHit) return geometryHit;
            ctor = Object.getPrototypeOf(ctor);
        }

        return this._resolveEntries(this._byTopology.get(target.material.topology), target);
    }

    /**
     * 创建带内置相交器的默认注册表。
     *
     * @remarks
     * 内置六项：五类拓扑（三角形列表 / 三角带 / 线段列表 / 折线 / 点）各一个，
     * 外加 **billboard 点的几何级覆盖**——它的绘制拓扑是 `TRIANGLE_LIST`（以 quad 绘制），
     * 语义却是"实例位置 + 尺寸"，只按拓扑分发会被误当成网格求交。
     * @returns 新的注册表实例
     */
    public static createDefault(): IntersectorRegistry {
        return new IntersectorRegistry()
            .registerByTopology(TOPOLOGY.TRIANGLE_LIST, () => new TriangleListIntersector())
            .registerByTopology(TOPOLOGY.TRIANGLE_STRIP, () => new TriangleStripIntersector())
            .registerByTopology(TOPOLOGY.LINE_LIST, () => new LineListIntersector())
            .registerByTopology(TOPOLOGY.LINE_STRIP, () => new LineStripIntersector())
            .registerByTopology(TOPOLOGY.POINT_LIST, () => new PointListIntersector())
            .registerByGeometry(PointsGeometry, () => new BillboardPointIntersector());
    }

    private _resolveEntries(entries: RegistryEntry[] | undefined, target: IntersectTarget): RayIntersector | null {
        if (!entries) return null;
        for (let i = 0; i < entries.length; i++) {
            const intersector = entries[i].factory(target);
            if (intersector) return intersector;
        }
        return null;
    }

    private _insert<K>(map: Map<K, RegistryEntry[]>, key: K, entry: RegistryEntry): void {
        const list = map.get(key);
        if (list) {
            list.push(entry);
            list.sort((a, b) => b.priority - a.priority);
        } else {
            map.set(key, [entry]);
        }
        this._revision++;
    }

    private _remove<K>(map: Map<K, RegistryEntry[]>, key: K, factory?: IntersectorFactory): this {
        const list = map.get(key);
        if (!list) return this;

        if (!factory) {
            map.delete(key);
        } else {
            const index = list.findIndex(entry => entry.factory === factory);
            if (index === -1) return this;
            list.splice(index, 1);
            if (list.length === 0) map.delete(key);
        }

        this._revision++;
        return this;
    }
}
