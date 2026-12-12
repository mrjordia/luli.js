import { Entity, EntityQueryOptions } from "./entity";
import { Nullable } from '../util/nullable';
import { FOG_TYPE } from '../constant';
import { SpatialIndex, SpatialIndexOptions } from './spatial/spatial-index';
import { Raycaster } from './raycast/raycaster';
import type { RaycastOptions } from './raycast/raycast-options';
import type { COLOR_SPACE } from '../color/color-space';
import type { Environment } from '../environment/environment';
import type { AbstractTexture } from '../texture/abstract-texture';

/**
 * 雾配置。
 * @group 场景实体
 */
export interface FogConfig {
    /** 雾类型（线性 / 指数 / 经典指数） */
    type: FOG_TYPE;
    /** 雾颜色（`0xRRGGBB`） */
    color: number;
    /** 雾色输入空间；默认 SRGB（新管线转换为线性）。 */
    colorSpace?: COLOR_SPACE;
    /** 线性雾的近端距离（`type = LINEAR` 时使用） */
    near: Nullable<number>;
    /** 线性雾的远端距离（`type = LINEAR` 时使用） */
    far: Nullable<number>;
    /** 指数雾的密度（`EXPONENTIAL` / `EXPONENTIAL_CLASSIC` 时使用） */
    density: Nullable<number>;
}

/**
 * - `environment`：用 `scene.config.environment.specularCube`（mip0 = 原始 equirect→cube）；
 * - `cube`：直接用给定的立方体贴图。
 *
 * `null`（默认）= 不画天空，保留清屏色。
 * equirect 需先经 `EnvironmentRegistry` 转成 cube —— 不在渲染期做转换。
 */
export type SceneBackground =
    | { type: 'environment' }
    | { type: 'cube'; texture: AbstractTexture };

/**
 * 场景配置。
 * @group 场景实体
 */
export interface SceneConfig {
    /** 雾配置；null 表示无雾 */
    fog: Nullable<FogConfig>;
    /**
     * 全局环境：`null` = 不启用（既有示例零变化）。
     *
     * 由 `EnvironmentRegistry` 生成；材质侧还需 `useEnvironment = true` 才会使用。
     */
    environment?: Nullable<Environment>;
    /** 天空盒；`null` = 不画（保留清屏色）。 */
    background?: Nullable<SceneBackground>;
    /**
     * 环境（IBL + 天空）绕 +Y 的旋转弧度。默认 0。
     *
     * 只影响**采样方向**（SH / specular cube / 天空），不重新预过滤：
     * 同一份 `Environment` 可被不同场景以不同朝向使用。
     */
    environmentRotation?: number;
}

/**
 * 场景：实体树的根容器，并持有全局配置（雾 / 环境 IBL / 天空盒）。
 *
 * @remarks
 * 通过 {@link Scene.add}/{@link Scene.remove} 管理根实体，{@link Scene.queryEntities} 支持按名称 / 组件检索。
 * 结构变化（实体 / 组件增删）会自增 `revision`，供按结构建缓存的消费者（如空间索引）判断是否重建。
 * 空间索引为 opt-in，见 {@link Scene.createSpatialIndex}。
 *
 * @example
 * ```ts
 * const scene = new Scene({ fog: { type: FOG_TYPE.LINEAR, color: 0x000000, near: 10, far: 100, density: null } });
 * const root = new Entity('root');
 * scene.add(root);
 * ```
 * @group 场景实体
 */
export class Scene {
    public config: Required<SceneConfig>;
    private _rootEntities: Entity[] = [];
    private _entityIdMap: Map<string, Entity> = new Map();
    /**
     * 结构版本号：实体 / 组件增删时自增。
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

    /** 当前空间索引（未创建时为 null） */
    private _spatialIndex: SpatialIndex | null = null;

    public get spatialIndex(): SpatialIndex | null {
        return this._spatialIndex;
    }

    /**
     * 创建（或替换）空间索引。
     *
     * **opt-in**：默认不创建 —— 对 <1k 物体的场景，构建 + 维护成本高于线性遍历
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

    /** 当前射线查询器（未创建时为 null） */
    private _raycaster: Raycaster | null = null;

    /**
     * 创建（或替换）射线查询器。
     *
     * @remarks
     * 与 {@link createSpatialIndex} 对称：都属于"场景级查询加速 / 服务"，由场景拥有生命周期。
     * 已有实例会被 `destroy()` 后替换。注册自定义相交器请使用 `scene.raycaster.intersectors`。
     * @param options 默认查询选项（可被单次调用覆盖）
     * @returns 新建的查询器
     */
    public createRaycaster(options?: RaycastOptions): Raycaster {
        this._raycaster?.destroy();
        this._raycaster = new Raycaster(this, options);
        return this._raycaster;
    }

    /**
     * 当前射线查询器（**懒创建**，使用默认选项）。
     *
     * @remarks
     * 懒创建使"没用到拾取"的场景零开销；需要自定义默认选项时先调 {@link createRaycaster}。
     */
    public get raycaster(): Raycaster {
        if (!this._raycaster) this._raycaster = new Raycaster(this);
        return this._raycaster;
    }

    public destroyRaycaster(): void {
        this._raycaster?.destroy();
        this._raycaster = null;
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
        this.destroyRaycaster();
        for (const entity of roots) {
            entity.destroy();
        }
    }
}