import { COMPONENT_TYPE } from "../constant";
import { GraphicComponent, GraphicComponentConfig } from "./graphic-component";
import { BaseLineGeometry } from "../geometry/base-line-geometry";
import { BaseLineMaterial } from "../material/base-line-material";

/** 线图形组件配置。 */
export interface BaseLineComponentConfig extends GraphicComponentConfig {
}

/** 线图形组件（线几何 + 线材质）。 */
export class BaseLineComponent extends GraphicComponent {
    constructor(geometry: BaseLineGeometry, material: BaseLineMaterial, config: Partial<BaseLineComponentConfig> = {}) {
        config.receiveShadow = false;
        super(COMPONENT_TYPE.MESH, geometry, material, config);
    }
}