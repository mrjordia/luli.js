import { AbstractFrustumCameraComponent, AbstractFrustumCameraComponentConfig } from "./abstract-frustum-camera-component";
import * as Algebra from "../math/algebra";
import { D2R } from "../math/algebra";

export interface PerspectiveCameraComponentConfig extends AbstractFrustumCameraComponentConfig {
    fovInRadian?: number;
}

export class PerspectiveCameraComponent extends AbstractFrustumCameraComponent {

    private _fov: number;

    constructor(config: PerspectiveCameraComponentConfig = {}) {
        super(config);
        this._fov = config.fovInRadian ?? 60 * D2R;
    }

    public get fov(): number {
        return this._fov;
    }

    public set fov(fovInRadian: number) {
        this._fov = fovInRadian;
        this.needUpdate = true;
    }

    public setPerspectiveParams(fovInRadian: number = 1.0471975, aspect: number = 16 / 9, near: number = 0.1, far: number = 1000): void {
        this._fov = fovInRadian;
        this._aspect = aspect;
        this._near = near;
        this._far = far;
        this.needUpdate = true;
    }

    protected updateProjectionMatrix(): void {

        Algebra.MakePerspective(this._fov,this._aspect, this._near, this._far, this.projectionMatrix);

    }
}