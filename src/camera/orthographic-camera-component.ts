import { AbstractFrustumCameraComponent, AbstractFrustumCameraComponentConfig } from "./abstract-frustum-camera-component";
import * as Algebra from "../math/algebra";

/**
 * 正交相机配置。
 * @group 相机
 */
export interface OrthographicCameraComponentConfig extends AbstractFrustumCameraComponentConfig {
    /** 左边界，默认 -1 */
    left?: number;
    /** 右边界，默认 1 */
    right?: number;
    /** 上边界，默认 1 */
    top?: number;
    /** 下边界，默认 -1 */
    bottom?: number;
}

/**
 * 正交相机组件（无透视缩放，远近物体等大）。
 *
 * @remarks
 * 投影由 `left/right/bottom/top/near/far` 决定（内部使用 `Algebra.MakeOrtho`）。
 * @group 相机
 */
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

    /** 宽高比（重写父类：设置时按高度重算 left/right 边界） */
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

    /**
     * 一次性设置正交投影的边界参数。
     * @param left 左边界
     * @param right 右边界
     * @param bottom 下边界
     * @param top 上边界
     * @param near 近裁剪面距离，默认 0.1
     * @param far 远裁剪面距离，默认 1000
     */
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

    /**
     * 指定深度处单像素对应的世界长度。
     *
     * @remarks
     * 正交投影无近大远小，单像素世界长度恒为 `(top - bottom) / pixelHeight`，
     * 与 `distance` 无关（参数为对齐抽象签名而保留）。
     * @param _distance 距相机的视图空间深度（正交投影下不影响结果）
     * @param pixelHeight 画布像素高度
     * @returns 单像素对应的世界长度；`pixelHeight <= 0` 时返回 0
     */
    public worldPerPixelAt(_distance: number, pixelHeight: number): number {
        if (!(pixelHeight > 0)) return 0;
        return (this._top - this._bottom) / pixelHeight;
    }
}