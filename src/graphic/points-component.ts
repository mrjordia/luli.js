import { COMPONENT_TYPE } from "../constant";
import { PointsGeometry } from "../geometry/points-geometry";
import { PointsMaterial } from "../material/points-material";
import { GraphicComponent, GraphicComponentConfig } from "./graphic-component";

/** 点组件配置。 */
export interface PointsComponentConfig extends GraphicComponentConfig {
}

/** 点组件。 */
export class PointsComponent extends GraphicComponent {

    constructor(geometry: PointsGeometry, material: PointsMaterial, config: Partial<PointsComponentConfig> = {}) {
        config.receiveShadow = false;
        super(COMPONENT_TYPE.POINTS, geometry, material, config);
    }
}