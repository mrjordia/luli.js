import { AbstractFrustumCameraComponent, AbstractFrustumCameraComponentConfig } from "./abstract-frustum-camera-component";
import * as Algebra from "../math/algebra";

export interface OrthographicCameraComponentConfig extends AbstractFrustumCameraComponentConfig {
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
}

export class OrthographicCameraComponent extends AbstractFrustumCameraComponent {

    private _left: number;
    private _right: number;
    private _bottom: number;
    private _top: number;

    constructor(config: OrthographicCameraComponentConfig = {}) {
        super(config);
        this._left = config.left ?? -1;
        this._right = config.right ?? 1;
        this._bottom = config.bottom ?? -1;
        this._top = config.top ?? 1;
    }

    public get aspect(): number {
        return this._aspect;
    }

    public set aspect(aspectRatio: number) {
        if (aspectRatio <= 0 || this._aspect === aspectRatio) return;

        const height = this._top - this._bottom;
        const newWidth = height * aspectRatio;
        this._left = -newWidth / 2;
        this._right = newWidth / 2;

        this._aspect = aspectRatio;
        this.needUpdate = true;
    }

    public setOrthoParams(left: number, right: number, bottom: number, top: number, near: number = 0.1, far: number = 1000): void {
        this._left = left;
        this._right = right;
        this._bottom = bottom;
        this._top = top;
        this._near = near;
        this._far = far;
        this.needUpdate = true;
    }

    protected updateProjectionMatrix(): void {

        Algebra.MakeOrtho(this._left, this._right, this._bottom, this._top, this._near, this._far, this.projectionMatrix);

    }
}