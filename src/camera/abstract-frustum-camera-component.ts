import { AbstractCameraComponent, AbstractCameraComponentConfig } from './abstract-camera-component';

export interface AbstractFrustumCameraComponentConfig extends AbstractCameraComponentConfig {
    aspect?: number
    near?: number;
    far?: number;
}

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

    public get near(): number {
        return this._near;
    }

    public set near(near: number) {
        if (near <= 0 || this._near === near) return;
        this._near = near;
        this.needUpdate = true;
    }

    public get far(): number {
        return this._far;
    }

    public set far(far: number) {
        if (far <= 0 || this._far === far) return;
        this._far = far;
        this.needUpdate = true;
    }

    public get aspect(): number {
        return this._aspect;
    }

    public set aspect(aspectRatio: number) {
        if (aspectRatio <= 0 || this._aspect === aspectRatio) return;
        this._aspect = aspectRatio;
        this.needUpdate = true;
    }

}