import { Entity, EntityQueryOptions } from "./entity";
import { Nullable } from '../util/nullable';
import { FOG_TYPE } from '../constant';
import { SpatialIndex, SpatialIndexOptions } from './spatial/spatial-index';
import type { COLOR_SPACE } from '../color/color-space';
import type { Environment } from '../environment/environment';
import type { AbstractTexture } from '../texture/abstract-texture';

export interface FogConfig {
    type: FOG_TYPE;
    color: number;
    /** 雾色输入空间；默认 SRGB（新管线转换为线性）。 */
    colorSpace?: COLOR_SPACE;
    near: Nullable<number>;
    far: Nullable<number>;
    density: Nullable<number>;
}

/**
 * 天空盒来源（ADR-0003 Phase 4）。
 *
 * - `environment`：用 `scene.config.environment.specularCube`（mip0 = 原始 equirect→cube）；
 * - `cube`：直接用给定的立方体贴图。
 *
 * `null`（默认）= 不画天空，保留清屏色。
 * equirect 需先经 `EnvironmentRegistry` 转成 cube —— 不在渲染期做转换。
 */
export type SceneBackground =
    | { type: 'environment' }
    | { type: 'cube'; texture: AbstractTexture };

export interface SceneConfig {
    fog: Nullable<FogConfig>;
    /**
     * 全局环境（IBL，ADR-0003）：`null` = 不启用（既有示例零变化）。
     *
     * 由 `EnvironmentRegistry` 生成；材质侧还需 `useEnvironment = true` 才会使用。
     */
    environment?: Nullable<Environment>;
    /** 天空盒（Phase 4）；`null` = 不画（保留清屏色）。 */
    background?: Nullable<SceneBackground>;
    /**
     * 环境（IBL + 天空）绕 +Y 的旋转弧度（Phase 6）。默认 0。
     *
     * 只影响**采样方向**（SH / specular cube / 天空），不重新预过滤：
     * 同一份 `Environment` 可被不同场景以不同朝向使用。
     */
    environmentRotation?: number;
}

export class Scene {
    public config: Required<SceneConfig>;
    private _rootEntities: Entity[] = [];
    private _entityIdMap: Map<string, Entity> = new Map();
    /**
     * 结构版本号：实体 / 组件增删时自增（见 `VISIBILITY-CONTRACT.md` §6.4）。
     *
     * 只增不减；**可见性 / 变换变化不会改变它** —— 那两类变化由每帧求值覆盖，
     * 不属于"结构变化"。按结构建缓存的消费者（空间索引等）只需比较该值即可
     * 判断是否需要全量重建。
     */
    private _revision = 0;

    /** 结构版本号（只读） */
    public get revision(): number {
        return this._revision;
    }

    /**
     * 手动通知"结构已变化"。
     *
     * 正常路径已由 `Scene.add/remove/clear/destroy` 与 `Entity.addComponent/removeComponent/
     * add/remove/destroy` 自动触发；此方法仅用于无法被这些钩子覆盖的场景。
     */
    public invalidate(): this {
        this._revision++;
        return this;
    }

    /** 当前空间索引（未创建时为 null，ADR-0004 §6） */
    private _spatialIndex: SpatialIndex | null = null;

    public get spatialIndex(): SpatialIndex | null {
        return this._spatialIndex;
    }

    /**
     * 创建（或替换）空间索引。
     *
     * **opt-in**：默认不创建 —— 对 <1k 物体的场景，构建 + 维护成本高于线性遍历
     * （ADR-0004 §6.1 有量化对比表）。
     */
    public createSpatialIndex(options?: SpatialIndexOptions): SpatialIndex {
        this._spatialIndex?.destroy();
        this._spatialIndex = new SpatialIndex(this, options);
        return this._spatialIndex;
    }

    public destroySpatialIndex(): void {
        this._spatialIndex?.destroy();
        this._spatialIndex = null;
    }

    constructor(config: Partial<SceneConfig> = {}) {
        this.config = {
            fog: config.fog ?? null,
            environment: config.environment ?? null,
            background: config.background ?? null,
            environmentRotation: config.environmentRotation ?? 0,
        };

    }

    public get rootEntities(): Entity[] { return this._rootEntities; }

    public add(entity: Entity, parent?: Entity): this {
        if (this._entityIdMap.has(entity.id)) {
            console.warn(`实体 ${entity.name} (ID: ${entity.id}) 已存在于场景中`);
            return this;
        }

        if (parent) {
            parent.add(entity);
        } else {
            if (!this._rootEntities.includes(entity)) {
                this._rootEntities.push(entity);
            }
        }

        this._entityIdMap.set(entity.id, entity);
        this._traverseEntity(entity, (child) => {
            this._entityIdMap.set(child.id, child);
        });
        // 子树整体绑定到本场景（父实体路径下 `parent.add` 已绑定，这里幂等）
        entity.bindOwnerScene(this);
        this._revision++;

        return this;
    }

    public remove(entity: Entity): this {
        if (!this._entityIdMap.has(entity.id)) {
            console.warn(`实体 ${entity.name} (ID: ${entity.id}) 不存在于场景中`);
            return this;
        }

        if (entity.parent) {
            entity.parent.remove(entity);
        } else {
            const index = this._rootEntities.indexOf(entity);
            if (index > -1) {
                this._rootEntities.splice(index, 1);
            }
        }

        this._traverseEntity(entity, (child) => {
            this._entityIdMap.delete(child.id);
        });
        this._entityIdMap.delete(entity.id);
        entity.bindOwnerScene(null);
        this._revision++;

        return this;
    }

    public queryEntities(options: EntityQueryOptions): Entity[] {
        const result: Entity[] = [];
        const { name, componentTypes = [], recursive = true } = options;

        const traverse = (entity: Entity) => {
            const nameMatch = !name || entity.name === name;
            const componentMatch = componentTypes.every(type =>
                entity.getComponent(type) !== null
            );

            if (nameMatch && componentMatch) {
                result.push(entity);
            }

            if (recursive) {
                entity.children.forEach(traverse);
            }
        };

        this._rootEntities.forEach(traverse);
        return result;
    }

    public getEntityById(id: string): Entity | null {
        return this._entityIdMap.get(id) ?? null;
    }

    public clear(): this {
        // remove() 会就地 splice `_rootEntities`：必须遍历副本，
        // 否则多根实体时会漏删，并在越界元素上访问 `undefined.id` 抛 TypeError。
        const roots = this._rootEntities.slice();
        for (const entity of roots) this.remove(entity);
        this._rootEntities = [];
        return this;
    }

    private _traverseEntity(entity: Entity, callback: (entity: Entity) => void): void {
        callback(entity);
        entity.children.forEach(child => this._traverseEntity(child, callback));
    }

    public destroy(): void {
        const roots = this._rootEntities.slice();
        this._rootEntities.length = 0;
        this._entityIdMap.clear();
        this._revision++;
        this.destroySpatialIndex();
        for (const entity of roots) {
            entity.destroy();
        }
    }
}