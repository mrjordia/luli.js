import { UUIDGenerator } from '../util/uuid';
import { Component } from './component';
import { TransformComponent } from './transform-component';
import { COMPONENT_TYPE } from '../constant';
// 仅类型引用：`scene.ts` 以值方式依赖 `Entity`，这里若用值导入会形成运行时循环依赖。
import type { Scene } from './scene';

/**
 * 实体查询条件。
 * @group 场景实体
 */
export interface EntityQueryOptions {
    /** 按名称精确匹配（可选） */
    name?: string;
    /** 需同时具备的组件类型集合（可选） */
    componentTypes?: COMPONENT_TYPE[];
    /** 是否递归查询子实体，默认 true */
    recursive?: boolean;
}

/**
 * 场景实体（Ecs 中的节点 / 对象）。
 *
 * @remarks
 * 每个实体自带一个 {@link TransformComponent}，并可挂载任意多个 {@link Component}。
 * 支持父子层级（{@link Entity.add}/{@link Entity.remove}），世界矩阵由 `TransformSystem` 每帧计算。
 * 组件增删 / 子树增删会触发所属场景的结构版本号自增（`Scene.revision`）。
 * @group 场景实体
 */
export class Entity {

    public readonly id = UUIDGenerator.generate();
    public name: string = 'Entity';
    public parent: Entity | null = null;
    public children: Entity[] = [];
    public enabled = true;

    /**
     * 是否参与射线 / 交互查询（默认 `true`，按祖先链 AND 级联）。
     *
     * @remarks
     * 与 {@link enabled} 正交：`enabled = false` 时整棵子树既不渲染也不可拾取；
     * `pickable = false` 只让整棵子树"看得见但点不到"（一整棵 gizmo 树只需在根节点关闭）。
     * 由 `core/raycast` 读取：线性遍历时直接剪枝子树，索引路径上逐候选检查祖先链。
     */
    public pickable = true;

    private _components: Map<COMPONENT_TYPE, Component> = new Map();
    private _transformComponent: TransformComponent;

    /**
     * 所属场景（由 `Scene.add` / `Entity.add` 绑定到整棵子树）。
     *
     * 唯一用途：结构变化（组件增删、子树增删）时通知场景自增 `Scene.revision`，
     * 供"按结构建缓存"的消费者（如空间索引）判断是否需要重建。
     *
     * 可见性 / 变换变化**不会**触发通知 —— 那两类变化由每帧求值覆盖，不属于结构变化。
     */
    private _ownerScene: Scene | null = null;

    get position() {
        return this._transformComponent.position;
    }
    get rotation() {
        return this._transformComponent.rotation;
    }
    get scale() {
        return this._transformComponent.scale;
    }
    get worldMatrix() {
        return this._transformComponent.worldMatrix;
    }

    public get transformComponent(): TransformComponent {
        return this._transformComponent;
    }

    /** 所属场景；未加入任何场景时为 null */
    public get ownerScene(): Scene | null {
        return this._ownerScene;
    }

    /**
     * 绑定 / 解绑所属场景，并递归覆盖整棵子树。
     *
     * **内部 API**：由 `Scene.add` / `Scene.remove` / `Entity.add` / `Entity.remove` 调用，
     * 调用方负责随后触发一次 `Scene.invalidate()`（避免逐节点重复自增版本号）。
     * 递归是必要的：子树可能来自另一个场景（跨场景移动实体），必须整体改绑。
     */
    public bindOwnerScene(scene: Scene | null): void {
        this._ownerScene = scene;
        for (let i = 0; i < this.children.length; i++) {
            this.children[i].bindOwnerScene(scene);
        }
    }

    constructor(name: string) {
        this.name = name;
        this._transformComponent = new TransformComponent();
        this.addComponent(this._transformComponent);
    }

    public addComponent(component: Component): this {
        if (this._components.has(component.type)) {
            console.warn(`Entity ${this.name} 已存在 ${COMPONENT_TYPE[component.type]} 组件`);
            return this;
        }
        this._components.set(component.type, component);
        component.onAttach(this);
        this._ownerScene?.invalidate();
        return this;
    }

    public getComponent<T extends Component>(type: COMPONENT_TYPE): T | null {
        return this._components.get(type) as T | null;
    }

    /**
     * 沿当前实体到父链查找组件。
     * 用于 glTF 多 primitive：Skeleton/Animation 挂在节点实体上，Mesh 挂在 primitive 子实体上。
     */
    public getComponentInHierarchy<T extends Component>(type: COMPONENT_TYPE): T | null {
        let current: Entity | null = this;
        while (current) {
            const component = current.getComponent<T>(type);
            if (component) return component;
            current = current.parent;
        }
        return null;
    }

    /**
     * 遍历本实体挂载的全部组件（不复制、不分配数组）。
     *
     * @remarks
     * 供需要"枚举所有组件"的通用查询使用（如射线粗相位的线性遍历路径）；
     * 业务代码通常应按 {@link COMPONENT_TYPE} 用 {@link getComponent} 精确取用。
     * 遍历期间不得增删组件（`Map` 的迭代语义不保证此时的行为）。
     * @param visitor 访问回调，按 `Map` 的插入顺序调用
     */
    public forEachComponent(visitor: (component: Component) => void): void {
        this._components.forEach(visitor);
    }

    public removeComponent(type: COMPONENT_TYPE): this {
        const component = this._components.get(type);
        if (component) {
            component.onDetach();
            this._components.delete(type);
            this._ownerScene?.invalidate();
        }
        return this;
    }

    public add(child: Entity): this {
        if (child.parent) {
            child.parent.remove(child);
        }
        child.parent = this;
        this.children.push(child);
        // 子树改绑到本实体所属场景（跨场景移动实体时整体切换）
        child.bindOwnerScene(this._ownerScene);
        this._ownerScene?.invalidate();
        return this;
    }

    public remove(child: Entity): this {
        const index = this.children.indexOf(child);
        if (index > -1) {
            this.children.splice(index, 1);
            child.parent = null;
            // 离开场景树 → 解绑，避免后续组件变更通知到已不包含它的场景
            child.bindOwnerScene(null);
            this._ownerScene?.invalidate();
        }
        return this;
    }

    public update(delta: number): void { }

    /**
     * 递归销毁实体：子实体 → 组件资源 → 从父实体移除。
     */
    public destroy(): void {
        const children = this.children.slice();
        this.children.length = 0;
        for (const child of children) {
            child.destroy();
        }

        const components = Array.from(this._components.values());
        this._components.clear();
        for (const component of components) {
            try {
                component.onDetach();
                component.destroy();
            } catch (error) {
                console.warn(`[Entity] 销毁组件 ${component.type} 失败`, error);
            }
        }

        this.enabled = false;
        // 结构已变化（组件全部清空），且实体即将离开所属场景
        this._ownerScene?.invalidate();
        this._ownerScene = null;
        if (this.parent) {
            this.parent.remove(this);
        }
        this.parent = null;
    }
    
}