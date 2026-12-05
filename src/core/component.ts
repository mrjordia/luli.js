import { COMPONENT_TYPE } from "../constant";
import { UUIDGenerator } from "../util/uuid";
import { Entity } from "./entity";

export interface ComponentConfig {
    name?: string;
}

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