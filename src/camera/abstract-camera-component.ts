import { Component, ComponentConfig } from "../core/component";
import { Matrix44 } from "../math/matrix44";
import * as Algebra from "../math/algebra";
import { COMPONENT_TYPE } from "../constant";
import { Frustum } from "../math/frustum";

/**
 * 相机组件基础配置。
 * @group 相机
 */
export interface AbstractCameraComponentConfig extends ComponentConfig {
}

/**
 * 相机组件抽象基类。
 *
 * @remarks
 * 负责维护视图矩阵、投影矩阵及其逆与乘积（View-Projection），
 * 以及由 View-Projection 推导出的视锥 {@link Frustum}（用于视锥剔除）。
 * 具体相机（透视 / 正交）通过实现受保护的 `updateProjectionMatrix()` 决定投影方式；
 * 视图矩阵来自实体 `TransformComponent` 的世界矩阵求逆。
 * 矩阵重算入口为 {@link AbstractCameraComponent.updateMatrices}，由 `CameraSystem` 每帧按需调用。
 * @group 相机
 */
export abstract class AbstractCameraComponent extends Component {
    /** 视图矩阵（世界 → 相机空间）。 */
    public readonly viewMatrix: Matrix44 = new Matrix44();
    /** 视图矩阵的逆（相机 → 世界空间）。 */
    public readonly inverseViewMatrix: Matrix44 = new Matrix44();
    /** 投影矩阵（相机 → 裁剪空间）。 */
    public readonly projectionMatrix: Matrix44 = new Matrix44();
    /** 投影矩阵的逆（用于反投影重建射线）。 */
    public readonly inverseProjectionMatrix: Matrix44 = new Matrix44();
    /** 视图-投影矩阵（`projection * view`，世界 → 裁剪空间）。 */
    public readonly viewProjectionMatrix: Matrix44 = new Matrix44();

    /** 当前视锥（由 View-Projection 推导，用于剔除）。 */
    public readonly frustum: Frustum = new Frustum();

    /** 是否需要重算相机矩阵（投影参数或变换变化时置 true）。 */
    public needUpdate: boolean = true;

    /** 上次用于计算视图矩阵的 Transform 世界矩阵版本，用于检测"仅移动相机"的情况 */
    private _lastTransformWorldVersion = -1;

    constructor(config: AbstractCameraComponentConfig = {}) {
        super(COMPONENT_TYPE.CAMERA, config);

    }

    protected abstract updateProjectionMatrix(): void;

    protected updateViewMatrix(): void {
        if (!this.entity) return;
        const trsComp = this.entity.transformComponent;
        Algebra.Copy(trsComp.worldMatrix, this.inverseViewMatrix);
        Algebra.InvertAffine(this.inverseViewMatrix, this.viewMatrix);
    }

    /**
     * 按需重算视图矩阵、投影矩阵及其派生矩阵与视锥。
     *
     * @remarks
     * 同时考虑 `needUpdate` 与实体世界矩阵版本号（`worldVersion`）变化，
     * 因此"仅移动相机"也能触发视图矩阵刷新。
     */
    public updateMatrices(): void {
        if (!this.entity) return;
        const trsComp = this.entity.transformComponent;
        // TransformSystem(priority 1000) 先于 CameraSystem(priority 3000) 执行，
        // 并会在重算世界矩阵后清掉 needUpdate；因此这里以 worldVersion 变化为准，
        // 否则"只移动相机"时视图矩阵不会刷新。
        const transformChanged =
            !!trsComp && trsComp.worldVersion !== this._lastTransformWorldVersion;
        if (!this.needUpdate && !transformChanged) return;
        if (trsComp) this._lastTransformWorldVersion = trsComp.worldVersion;

        this.updateViewMatrix();
        this.updateProjectionMatrix();
        Algebra.InvertMat44(this.projectionMatrix, this.inverseProjectionMatrix);
        Algebra.MultiplyMat44(this.projectionMatrix, this.viewMatrix, this.viewProjectionMatrix);
        Algebra.FrustumFromViewProjection(this.frustum, this.viewProjectionMatrix);
        this.needUpdate = false;
    }
}