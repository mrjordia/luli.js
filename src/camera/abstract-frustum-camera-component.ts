import { AbstractCameraComponent, AbstractCameraComponentConfig } from './abstract-camera-component';

/**
 * 视锥相机基础配置（透视 / 正交共用）。
 * @group 相机
 */
export interface AbstractFrustumCameraComponentConfig extends AbstractCameraComponentConfig {
    /** 宽高比（宽 / 高），默认 16/9 */
    aspect?: number
    /** 近裁剪面距离，默认 0.1 */
    near?: number;
    /** 远裁剪面距离，默认 100 */
    far?: number;
}

/**
 * 带视锥参数的相机抽象基类（透视 / 正交相机的共同父类）。
 *
 * @remarks
 * 在 {@link AbstractCameraComponent} 基础上增加 `near` / `far` / `aspect`；
 * 任一参数变化都会把 `needUpdate` 置为 true，以触发投影矩阵重算。
 * @group 相机
 */
export abstract class AbstractFrustumCameraComponent extends AbstractCameraComponent {

    protected _near: number;
    protected _far: number;
    protected _aspect: number;

    constructor(config: AbstractFrustumCameraComponentConfig = {}) {
        super(config);
        this._near = config.near ?? 0.1;
        this._far = config.far ?? 100;
        this._aspect = config.aspect ?? 16 / 9;
    }

    /** 近裁剪面距离（设置时校验 > 0 并触发重算） */
    public get near(): number {
        return this._near;
    }

    public set near(near: number) {
        if (near <= 0 || this._near === near) return;
        this._near = near;
        this.needUpdate = true;
    }

    /** 远裁剪面距离（设置时校验 > 0 并触发重算） */
    public get far(): number {
        return this._far;
    }

    public set far(far: number) {
        if (far <= 0 || this._far === far) return;
        this._far = far;
        this.needUpdate = true;
    }

    /** 宽高比（宽 / 高；设置时校验 > 0 并触发重算） */
    public get aspect(): number {
        return this._aspect;
    }

    public set aspect(aspectRatio: number) {
        if (aspectRatio <= 0 || this._aspect === aspectRatio) return;
        this._aspect = aspectRatio;
        this.needUpdate = true;
    }

}