import * as Algebra from '../math/algebra';
import { COMPONENT_TYPE, LIGHT_TYPE } from '../constant';
import { Component, ComponentConfig } from '../core/component';
import { Color3 } from '../math/color3';
import { COLOR_SPACE, srgbToLinear3 } from '../color/color-space';

export interface AbstractLightComponentConfig extends ComponentConfig {
    color: Color3;
    /** 灯光颜色输入空间；默认 SRGB（新管线转换为线性）。 */
    colorSpace?: COLOR_SPACE;
    intensity: number;
    castShadow: boolean;
    shadowBias: number;
    shadowDepthOffset: number;
    minimizeByOnlyCaster: boolean;
}

export abstract class AbstractLightComponent extends Component {
    public abstract lightType: LIGHT_TYPE;

    protected _config: AbstractLightComponentConfig;
    protected _intensityInternal: number;

    constructor(config: Partial<AbstractLightComponentConfig> = {}) {
        super(COMPONENT_TYPE.LIGHT, config);
        this._config = {
            color: config.color ?? new Color3(1, 1, 1),
            colorSpace: config.colorSpace ?? COLOR_SPACE.SRGB,
            intensity: config.intensity ?? 1.0,
            castShadow: config.castShadow ?? false,
            shadowBias: config.shadowBias ?? 0.001,
            shadowDepthOffset: config.shadowDepthOffset ?? 5,
            minimizeByOnlyCaster: config.minimizeByOnlyCaster ?? false,
            ...config
        };
        this._intensityInternal = this._config.intensity;
    }

    public get shadowBias(): number {
        return this._config.shadowBias;
    }

    public get castShadow(): boolean {
        return this._config.castShadow;
    }

    public get color(): Color3 {
        return this._config.color;
    }

    public set color(color: Color3) {
        Algebra.Copy<Color3>(color, this._config.color);
    }

    public get intensity(): number {
        return this._config.intensity;
    }

    public set intensity(intensity: number) {
        this._config.intensity = intensity;
        this._intensityInternal = intensity * 3.14159;
    }

    public get shadowDepthOffset(): number {
        return this._config.shadowDepthOffset;
    }

    public set shadowDepthOffset(offset: number) {
        this._config.shadowDepthOffset = offset;
    }

    public get minimizeByOnlyCaster(): boolean {
        return this._config.minimizeByOnlyCaster;
    }

    public set minimizeByOnlyCaster(val: boolean) {
        this._config.minimizeByOnlyCaster = val;
    }

    public abstract getLightData(
        out: Float32Array,
        offset: number,
        linearizeColor?: boolean
    ): void;

    /** 写入灯光颜色；新颜色管线中把 sRGB 转换为线性。 */
    protected writeColor(out: Float32Array, offset: number, linearizeColor: boolean): void {
        const color = this._config.color;
        const convert = linearizeColor
            && (this._config.colorSpace ?? COLOR_SPACE.SRGB) === COLOR_SPACE.SRGB;
        if (convert) {
            const [r, g, b] = srgbToLinear3(color.r, color.g, color.b);
            out[offset + 0] = r;
            out[offset + 1] = g;
            out[offset + 2] = b;
            return;
        }
        out[offset + 0] = color.r;
        out[offset + 1] = color.g;
        out[offset + 2] = color.b;
    }

}