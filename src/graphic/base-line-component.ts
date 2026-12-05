import { COMPONENT_TYPE } from "../constant";
import { GraphicComponent, GraphicComponentConfig } from "./graphic-component";
import { BaseLineGeometry } from "../geometry/base-line-geometry";
import { BaseLineMaterial } from "../material/base-line-material";

export interface BaseLineComponentConfig extends GraphicComponentConfig {
}

export class BaseLineComponent extends GraphicComponent {
    constructor(geometry: BaseLineGeometry, material: BaseLineMaterial, config: Partial<BaseLineComponentConfig> = {}) {
        config.receiveShadow = false;
        super(COMPONENT_TYPE.MESH, geometry, material, config);
    }
}