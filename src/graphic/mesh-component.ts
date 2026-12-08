import { AbstractGeometry } from '../geometry/abstract-geometry';
import { AbstractMaterial } from '../material/abstract-material';
import { COMPONENT_TYPE } from '../constant';
import { GraphicComponentConfig, GraphicComponent } from './graphic-component';

/** 网格组件配置。 */
export interface MeshComponentConfig extends GraphicComponentConfig {
}

/** 网格组件（单个几何 + 材质）。 */
export class MeshComponent extends GraphicComponent {

    constructor(geometry: AbstractGeometry, material: AbstractMaterial, config: Partial<MeshComponentConfig> = {}) {
        super(COMPONENT_TYPE.MESH, geometry, material, config);
    }
}