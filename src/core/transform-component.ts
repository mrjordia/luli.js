import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';
import { Matrix44 } from '../math/matrix44';
import * as Algebra from '../math/algebra';
import { Component } from './component';
import { COMPONENT_TYPE } from '../constant';

/**
 * 变换组件：维护实体的本地 TRS（position / rotation / scale）与世界矩阵。
 *
 * @remarks
 * - 本地矩阵由 TRS 合成（`Algebra.ComposeMat44`），世界矩阵 = 父世界矩阵 × 本地矩阵；
 * - 每帧由 `TransformSystem` 调用 {@link TransformComponent.updateWorldMatrix} 更新；
 * - `worldVersion` 每次真正重算世界矩阵时自增，供相机 / 挂点等跟随者做变更检测。
 * @group 场景实体
 */
export class TransformComponent extends Component {
    private _position: Vector3 = new Vector3(0, 0, 0);
    private _rotation: Quaternion = new Quaternion(0, 0, 0, 1);
    private _scale: Vector3 = new Vector3(1, 1, 1);
    private _worldMatrix: Matrix44 = new Matrix44();
    private _localMatrix: Matrix44 = new Matrix44();
    private _wldPosition: Vector3 = new Vector3(0, 0, 0);
    private _wldRotation: Quaternion = new Quaternion(0, 0, 0, 1);
    private _wldScale: Vector3 = new Vector3(1, 1, 1);

    public needUpdate = true;

    /** 上一次本地矩阵合成结果快照，用于发现 position/rotation/scale 的原地修改 */
    private readonly _lastLocalElements = new Float32Array(16);
    private _hasComposedLocal = false;
    private _worldVersion = 0;

    constructor() {
        super(COMPONENT_TYPE.TRANSFORM);
    }

    public get position(): Vector3 {
        return this._position;
    }

    public set position(value: Vector3) {
        Algebra.Copy(value, this._position);
        this.needUpdate = true;
    }

    public get rotation(): Quaternion {
        return this._rotation;
    }

    public set rotation(value: Quaternion) {
        Algebra.Copy(value, this._rotation);
        this.needUpdate = true;
    }

    public get scale(): Vector3 {
        return this._scale;
    }

    public set scale(value: Vector3) {
        Algebra.Copy(value, this._scale);
        this.needUpdate = true;
    }

    public get worldMatrix(): Matrix44 {
        return this._worldMatrix;
    }

    /**
     * 世界矩阵版本号：每次真正重算 worldMatrix 时自增。
     * 供 Camera/Attachment 等"跟随世界矩阵"的消费者做变更检测，
     * 避免依赖 needUpdate（它会被 TransformSystem 在相机系统之前清除）。
     */
    public get worldVersion(): number {
        return this._worldVersion;
    }

    public get localMatrix(): Matrix44 {
        return this._localMatrix;
    }

    public set localMatrix(value: Matrix44) {
        Algebra.DecomposeMat44(value, this._scale, this._rotation, this._position);
        this.needUpdate = true;
    }

    public getWorldScale(out?: Vector3): Vector3 {
        const _out = out || new Vector3(1, 1, 1);
        Algebra.Copy(this._wldScale, _out);
        return _out;
    }

    public getWorldPosition(out?: Vector3): Vector3 {
        const _out = out || new Vector3(0, 0, 0);
        Algebra.Copy(this._wldPosition, _out);
        return _out;
    }

    public getWorldRotation(out?: Quaternion): Quaternion {
        const _out = out || new Quaternion(0, 0, 0, 1);
        Algebra.Copy(this._wldRotation, _out);
        return _out;
    }

    public updateWorldMatrix(parentWorldMatrix?: Matrix44): void {
        const localMatrix = this._localMatrix;
        // 始终合成一次本地矩阵：position/rotation/scale 是可变的，
        // 允许调用方用 Algebra.Set3(out) 原地写入而不置脏，这里用快照比对兜住。
        Algebra.ComposeMat44(this._scale, this._rotation, this._position, localMatrix);
        const localChanged = this._isLocalChanged(localMatrix);

        // 仅在"没有父级 + 本地未变 + 未显式置脏"时跳过，避免根节点原地修改后不更新
        if (!this.needUpdate && !localChanged && !parentWorldMatrix) return;

        if (parentWorldMatrix) {
            Algebra.MultiplyMat44(parentWorldMatrix, localMatrix, this._worldMatrix);
        } else {
            Algebra.Copy(localMatrix, this._worldMatrix);
        }

        Algebra.DecomposeMat44(this._worldMatrix, this._wldScale, this._wldRotation, this._wldPosition);

        this.needUpdate = false;
        this._worldVersion++;
    }

    /** 与上次合成结果比较，并更新快照 */
    private _isLocalChanged(localMatrix: Matrix44): boolean {
        const src = localMatrix.elements;
        const snapshot = this._lastLocalElements;
        let changed = !this._hasComposedLocal;
        this._hasComposedLocal = true;
        for (let i = 0; i < 16; i++) {
            if (snapshot[i] !== src[i]) {
                changed = true;
                snapshot[i] = src[i];
            }
        }
        return changed;
    }
}