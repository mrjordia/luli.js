import * as Algebra from '../math/algebra';
import { LIGHT_TYPE, MAX_SHADOW_CASCADES } from '../constant';
import { Vector3 } from '../math/vector3';
import { AbstractLightComponent, AbstractLightComponentConfig } from './abstract-light-component';

/**
 * 平行光（方向光）配置。
 * @group 灯光
 */
export interface DirectionalLightComponentConfig extends AbstractLightComponentConfig {
    /** 光照方向（内部会归一化；默认 (-1,-1,-1)）。 */
    direction: Vector3;
    /** 级联阴影级数（0 表示无级联，最大 4），默认 3。 */
    cascadeCount: number;
    /** 级联分割 λ 系数 [0,1]（越大越偏向对数分割），默认 0.75。 */
    cascadeSplitLambda: number;
}

/**
 * 平行光组件（方向光，如太阳）。
 *
 * @remarks
 * 仅以方向定义光照（无位置衰减）；支持级联阴影（CSM）。
 * @group 灯光
 */
export class DirectionalLightComponent extends AbstractLightComponent {
    public lightType: LIGHT_TYPE = LIGHT_TYPE.DIRECTIONAL;

    constructor(config: Partial<DirectionalLightComponentConfig> = {}) {
        super({
            ...config,
            direction: config.direction ? Algebra.Normalized(config.direction) : Algebra.Normalized(new Vector3(-1, -1, -1)),
            cascadeCount: Math.max(1, Math.min(MAX_SHADOW_CASCADES, config.cascadeCount ?? 3)),
            cascadeSplitLambda: Math.max(0, Math.min(1, config.cascadeSplitLambda ?? 0.75)),
        } as DirectionalLightComponentConfig);
        this._intensityInternal = this._config.intensity * 3.14159;
    }

    /** 光照方向（读写；写入会归一化） */
    public get direction(): Vector3 {
        return (this._config as DirectionalLightComponentConfig).direction;
    }

    public set direction(direction: Vector3) {
        Algebra.Copy<Vector3>(Algebra.Normalized(direction), (this._config as DirectionalLightComponentConfig).direction);
    }

    /** 级联阴影级数（设置时钳制到 1..4） */
    public get cascadeCount(): number {
        return (this._config as DirectionalLightComponentConfig).cascadeCount;
    }

    public set cascadeCount(value: number) {
        (this._config as DirectionalLightComponentConfig).cascadeCount = Math.max(1, Math.min(MAX_SHADOW_CASCADES, value));
    }

    /** 级联分割 λ 系数（设置时钳制到 0..1） */
    public get cascadeSplitLambda(): number {
        return (this._config as DirectionalLightComponentConfig).cascadeSplitLambda;
    }

    public set cascadeSplitLambda(value: number) {
        (this._config as DirectionalLightComponentConfig).cascadeSplitLambda = Math.max(0, Math.min(1, value));
    }

    public getLightData(out: Float32Array, offset: number, linearizeColor = false): void {
        this.writeColor(out, offset, linearizeColor);
        out[offset + 3] = this._intensityInternal;

        out[offset + 4] = this.direction.x;
        out[offset + 5] = this.direction.y;
        out[offset + 6] = this.direction.z;
        out[offset + 7] = 0.0;

        out[offset + 12] = this.lightType;
        out[offset + 13] = 0;
        out[offset + 14] = this.castShadow ? 1 : 0;
        out[offset + 15] = this.enabled ? 1 : 0;

    }
}