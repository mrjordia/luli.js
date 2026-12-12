import { AbstractGeometry } from '../geometry/abstract-geometry';
import { RenderableGeometry } from '../geometry/renderable-geometry';
import { AbstractMaterial } from '../material/abstract-material';
import { Sphere } from '../math/sphere';
import { Aabb } from '../math/aabb';
import { Component, ComponentConfig } from '../core/component';
import { COMPONENT_TYPE } from '../constant';

/** 图形组件基础配置（几何 / 材质 / 可见性 / 渲染顺序等）。 */
export interface GraphicComponentConfig extends ComponentConfig {
    renderOrder: number,
    renderingGroupId: number,
    receiveShadow: boolean,
    castShadow: boolean,
    /** 是否由组件负责销毁 geometry（默认 false，共享资源由资产/调用方管理） */
    ownsGeometry?: boolean,
    /** 是否由组件负责销毁 material（默认 false） */
    ownsMaterial?: boolean,
    /**
     * 是否参与射线 / 交互查询（默认 `true`）。
     *
     * 与 `visible` / `enabled` 正交：关掉它不影响渲染与剔除，
     * 只让该组件"看得见但点不到"（gizmo、辅助线、背景板等）。
     */
    pickable?: boolean,
    /**
     * 额外的绘制趟材质：同一几何体 / 同一世界变换再画 N 次。
     *
     * 典型用途：stencil 遮罩写入、X-ray 高亮、描边外壳、CSG 多趟。
     * 每趟的绘制顺序由 `material.renderOrder` + 组件 `renderOrder` 决定
     * （排序首关键字 `sortOrder`，位于混合桶内）。
     * 额外趟不参与阴影投射（阴影按组件采集一次）。
     */
    passMaterials?: AbstractMaterial[],
}

/**
 * 图形组件抽象基类：几何 + 材质 + 可见性的可渲染组件。
 *
 * @remarks
 * 是所有可渲染组件（网格 / 点 / 线 / 实例 / LOD 等）的共同父类，
 * 由 `RenderSystem` 每帧收集并生成绘制命令；视锥剔除与射线拾取也基于此组件。
 * @group 图形
 */
export class GraphicComponent extends Component {
    public geometry: AbstractGeometry;
    public material: AbstractMaterial;

    public renderOrder: number = 0;
    public renderingGroupId: number = 0;

    /**
     * 资源所有权标记。
     * 默认 false：glTF 实例会共享同一份 geometry/material，组件销毁时绝不能触碰；
     * 只有"自己 new 出来、确定独占"的资源才应置为 true。
     */
    public ownsGeometry: boolean = false;
    public ownsMaterial: boolean = false;

    protected _receiveShadow: boolean = false;
    protected _castShadow: boolean = false;
    /** 是否参与射线 / 交互查询（与可见性正交） */
    protected _pickable: boolean = true;
    /** 额外绘制趟材质（同一几何体 / 同一世界变换重复绘制） */
    private _passMaterials: AbstractMaterial[] = [];

    constructor(type: COMPONENT_TYPE, geometry: AbstractGeometry, material: AbstractMaterial, config: Partial<GraphicComponentConfig> = {}) {
        super(type, config);
        this.geometry = geometry;
        this.material = material;
        this.renderOrder = config.renderOrder ?? 0;
        this.renderingGroupId = config.renderingGroupId ?? 0;
        this._receiveShadow = config.receiveShadow ?? false;
        this._castShadow = config.castShadow ?? false;
        this._pickable = config.pickable ?? true;
        this.ownsGeometry = config.ownsGeometry ?? false;
        this.ownsMaterial = config.ownsMaterial ?? false;
        this._passMaterials = config.passMaterials ? Array.from(config.passMaterials) : [];
    }

    /** 额外绘制趟材质（只读视图） */
    public get passMaterials(): ReadonlyArray<AbstractMaterial> {
        return this._passMaterials;
    }

    /** 追加一个绘制趟（重复材质忽略）；变更在下一帧生效 */
    public addPassMaterial(material: AbstractMaterial): void {
        if (this._passMaterials.indexOf(material) !== -1) return;
        this._passMaterials.push(material);
    }

    public removePassMaterial(material: AbstractMaterial): void {
        const index = this._passMaterials.indexOf(material);
        if (index === -1) return;
        this._passMaterials.splice(index, 1);
    }

    public clearPassMaterials(): void {
        this._passMaterials.length = 0;
    }

    public get receiveShadow(): boolean {
        return this._receiveShadow;
    }

    public set receiveShadow(value: boolean) {
        this._receiveShadow = value;
    }

    public get castShadow(): boolean {
        return this._castShadow;
    }

    public set castShadow(value: boolean) {
        this._castShadow = value;
    }

    /**
     * 是否参与射线 / 交互查询（默认 `true`）。
     *
     * @remarks
     * 与 {@link visible} 正交，是本库三个独立开关中的一个：
     *  - `entity.enabled`：整棵子树不渲染、不更新、不可拾取；
     *  - `component.visible`（= `enabled`）：该组件不渲染、不可拾取；
     *  - `pickable`：**照常渲染 / 投影 / 剔除，但射线打不到**。
     *
     * 由 `core/raycast` 的候选过滤读取（`RaycastOptions.pickableOnly`，默认 `true`）；
     * 该字段是纯状态读写，**不会**触发场景版本号或空间索引重建。
     */
    public get pickable(): boolean {
        return this._pickable;
    }

    public set pickable(value: boolean) {
        this._pickable = value;
    }

    /**
     * 可见性开关（与 three.js `Object3D.visible` / Babylon `isVisible` 同名）。
     *
     * **它是 `Component.enabled` 的访问器别名，不是独立状态**：
     *  - `visible = false` ⇒ 不产生渲染项、不投射也不接收阴影（与对标引擎一致）；
     *  - 不进入管线特征签名（`abstract-material.ts` 的 `featureKey`），不触发管线重建；
     *  - 动画 / 变换等其它组件继续工作 —— 需要"只停某一个组件"时直接用组件级 `enabled`。
     */
    public get visible(): boolean {
        return this.enabled;
    }

    public set visible(value: boolean) {
        this.enabled = value;
    }

    /**
     * 本次绘制的顶点输入源。
     * 默认直接使用几何体；实例化组件覆盖为"几何体 + 实例缓冲"的组合对象，
     * 渲染层因此无需感知实例化细节。
     */
    public get renderable(): RenderableGeometry {
        return this.geometry;
    }

    /**
     * 剔除用包围球（本地空间）。
     * 默认取几何体的模型包围球；实例化组件覆盖为"全部实例聚合"的包围球，
     * 从而保持几何体的包围体语义不被污染。
     */
    public get localBoundingSphere(): Sphere {
        return this.geometry.boundingSphere;
    }

    /**
     * 阴影范围计算用 AABB（本地空间）。
     * 语义同 {@link localBoundingSphere}：默认取几何体，实例化组件覆盖为聚合包围盒。
     */
    public get localAabb(): Aabb {
        return this.geometry.aabb;
    }

    /** 按所有权标记释放独占的 geometry/material；共享资源不受影响 */
    public destroy(): void {
        if (this.ownsGeometry) {
            try {
                this.geometry.destroy();
            } catch (error) {
                console.warn('[GraphicComponent] 释放 geometry 失败', error);
            }
        }
        if (this.ownsMaterial) {
            try {
                this.material.destroy();
            } catch (error) {
                console.warn('[GraphicComponent] 释放 material 失败', error);
            }
        }
        super.destroy();
    }
}