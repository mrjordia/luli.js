import { AbstractGeometry } from '../geometry/abstract-geometry';
import { AbstractMaterial } from '../material/abstract-material';
import { COMPONENT_TYPE } from '../constant';
import { GraphicComponentConfig, GraphicComponent } from './graphic-component';

export interface MeshComponentConfig extends GraphicComponentConfig {
}

export class MeshComponent extends GraphicComponent {

    constructor(geometry: AbstractGeometry, material: AbstractMaterial, config: Partial<MeshComponentConfig> = {}) {
        super(COMPONENT_TYPE.MESH, geometry, material, config);
    }
}