import { LIGHT_TYPE } from '../constant';
import { AbstractLightComponent, AbstractLightComponentConfig } from './abstract-light-component';

export interface PointLightComponentConfig extends AbstractLightComponentConfig {
    range: number;
}

export class PointLightComponent extends AbstractLightComponent {
    public lightType: LIGHT_TYPE = LIGHT_TYPE.POINT;

    constructor(config: Partial<PointLightComponentConfig> = {}) {
        super({
            range: config.range ?? 10.0,
            ...config
        } as PointLightComponentConfig);
        this._intensityInternal = this._config.intensity * 3.14159;
    }

    public get range(): number {
        return (this._config as PointLightComponentConfig).range;
    }

    public set range(range: number) {
        (this._config as PointLightComponentConfig).range = range;
    }

    public getLightData(out: Float32Array, offset: number, linearizeColor = false): void {
        this.writeColor(out, offset, linearizeColor);
        out[offset + 3] = this._intensityInternal;

        const pos = this.entity!.transformComponent.position;
        out[offset + 4] = pos.x;
        out[offset + 5] = pos.y;
        out[offset + 6] = pos.z;
        out[offset + 7] = 1.0;

        out[offset + 12] = this.lightType;
        out[offset + 13] = this.range;
        out[offset + 14] = this.castShadow ? 1 : 0;
        out[offset + 15] = this.enabled ? 1 : 0;
    }

}