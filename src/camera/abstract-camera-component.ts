import { Component, ComponentConfig } from "../core/component";
import { Matrix44 } from "../math/matrix44";
import * as Algebra from "../math/algebra";
import { COMPONENT_TYPE } from "../constant";
import { Frustum } from "../math/frustum";

export interface AbstractCameraComponentConfig extends ComponentConfig {
}

export abstract class AbstractCameraComponent extends Component {
    public readonly viewMatrix: Matrix44 = new Matrix44();
    public readonly inverseViewMatrix: Matrix44 = new Matrix44();
    public readonly projectionMatrix: Matrix44 = new Matrix44();
    public readonly inverseProjectionMatrix: Matrix44 = new Matrix44();
    public readonly viewProjectionMatrix: Matrix44 = new Matrix44();

    public readonly frustum: Frustum = new Frustum();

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