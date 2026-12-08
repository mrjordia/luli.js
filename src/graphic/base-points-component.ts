import { COMPONENT_TYPE } from "../constant";
import { BasePointsGeometry } from "../geometry/base-points-geometry";
import { BasePointsMaterial } from "../material/base-points-material";
import { GraphicComponent, GraphicComponentConfig } from "./graphic-component";

/** 点图形组件配置。 */
export interface BasePointsComponentConfig extends GraphicComponentConfig {
}

/** 点图形组件（点几何 + 点材质）。 */
export class BasePointsComponent extends GraphicComponent {

    constructor(geometry: BasePointsGeometry, material: BasePointsMaterial, config: Partial<BasePointsComponentConfig> = {}) {
        config.receiveShadow = false;
        super(COMPONENT_TYPE.POINTS, geometry, material, config);
    }
}