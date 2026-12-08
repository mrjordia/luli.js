import { LIGHT_TYPE } from '../constant';
import { AbstractLightComponent, AbstractLightComponentConfig } from './abstract-light-component';

/**
 * 点光源配置。
 * @group 灯光
 */
export interface PointLightComponentConfig extends AbstractLightComponentConfig {
    /** 光照范围（世界单位，超出后衰减为 0），默认 10。 */
    range: number;
}

/**
 * 点光源组件（全向，按 `range` 做距离衰减）。
 * @group 灯光
 */
export class PointLightComponent extends AbstractLightComponent {
    public lightType: LIGHT_TYPE = LIGHT_TYPE.POINT;

    constructor(config: Partial<PointLightComponentConfig> = {}) {
        super({
            range: config.range ?? 10.0,
            ...config
        } as PointLightComponentConfig);
        this._intensityInternal = this._config.intensity * 3.14159;
    }

    /** 光照范围（世界单位） */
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