import { AbstractFrustumCameraComponent, AbstractFrustumCameraComponentConfig } from "./abstract-frustum-camera-component";
import * as Algebra from "../math/algebra";
import { D2R } from "../math/algebra";

/**
 * 透视相机配置。
 * @group 相机
 */
export interface PerspectiveCameraComponentConfig extends AbstractFrustumCameraComponentConfig {
    /** 垂直视场角（弧度），默认 60° */
    fovInRadian?: number;
}

/**
 * 透视相机组件（近大远小，模拟真实投影）。
 *
 * @remarks
 * 投影由 `fov`（垂直视场角，弧度）、`aspect`、`near`、`far` 决定（内部使用 `Algebra.MakePerspective`）。
 * @group 相机
 */
export class PerspectiveCameraComponent extends AbstractFrustumCameraComponent {

    private _fov: number;

    constructor(config: PerspectiveCameraComponentConfig = {}) {
        super(config);
        this._fov = config.fovInRadian ?? 60 * D2R;
    }

    /** 垂直视场角（弧度） */
    public get fov(): number {
        return this._fov;
    }

    public set fov(fovInRadian: number) {
        this._fov = fovInRadian;
        this.needUpdate = true;
    }

    /**
     * 一次性设置透视投影参数。
     * @param fovInRadian 垂直视场角（弧度），默认约 60°（1.0471975 rad）
     * @param aspect 宽高比，默认 16/9
     * @param near 近裁剪面距离，默认 0.1
     * @param far 远裁剪面距离，默认 1000
     */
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

    /**
     * 指定深度处单像素对应的世界长度。
     *
     * @remarks
     * 垂直视场角 `fov` 决定该深度处的可见高度 `2·tan(fov/2)·|distance|`，
     * 除以像素高度即得单像素世界长度；与宽高比无关（像素在横纵方向等大）。
     * @param distance 距相机的视图空间深度（取绝对值）
     * @param pixelHeight 画布像素高度
     * @returns 单像素对应的世界长度；`pixelHeight <= 0` 时返回 0
     */
    public worldPerPixelAt(distance: number, pixelHeight: number): number {
        if (!(pixelHeight > 0)) return 0;
        return 2 * Math.tan(this._fov * 0.5) * Math.abs(distance) / pixelHeight;
    }
}