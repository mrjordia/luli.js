import { COMPONENT_TYPE } from "../constant";
import { PointsGeometry } from "../geometry/points-geometry";
import { PointsMaterial } from "../material/points-material";
import { GraphicComponent, GraphicComponentConfig } from "./graphic-component";

export interface PointsComponentConfig extends GraphicComponentConfig {
}

export class PointsComponent extends GraphicComponent {

    constructor(geometry: PointsGeometry, material: PointsMaterial, config: Partial<PointsComponentConfig> = {}) {
        config.receiveShadow = false;
        super(COMPONENT_TYPE.POINTS, geometry, material, config);
    }
}