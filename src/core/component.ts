import { COMPONENT_TYPE } from "../constant";
import { UUIDGenerator } from "../util/uuid";
import { Entity } from "./entity";

/**
 * 组件基础配置。
 * @group 场景实体
 */
export interface ComponentConfig {
    /** 组件名称（可选，便于调试与日志）。 */
    name?: string;
}

/**
 * 组件抽象基类（Ecs 组件）。
 *
 * @remarks
 * 组件通过 {@link COMPONENT_TYPE} 标识类型，挂载到 {@link Entity} 上并参与系统更新。
 * 生命周期：`onAttach`（挂载）→ 每帧由系统读取 → `onDetach`（卸载）→ `destroy`（释放资源）。
 * @group 场景实体
 */
export abstract class Component {
    public readonly id = UUIDGenerator.generate();
    public readonly name: string;
    public readonly type: COMPONENT_TYPE;
    public entity: Entity | null = null;
    public enabled = true;

    constructor(type: COMPONENT_TYPE, config: ComponentConfig = {}) {
        this.type = type;
        this.name = config.name || 'Component';
    }

    public onAttach(entity: Entity): void {
        this.entity = entity;
    }

    public onDetach(): void {
        this.entity = null;
    }

    /**
     * 释放组件资源；由 Entity.destroy() 级联调用。
     * 共享资源（geometry/material）默认不由组件销毁，由资产所有者负责。
     */
    public destroy(): void {
        this.entity = null;
    }
}