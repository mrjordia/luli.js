import { AnimationPoseBuffer } from './animation-pose-buffer';
import { Skeleton } from './skeleton';
import { Matrix44 } from '../math/matrix44';
import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';
import * as Algebra from '../math/algebra';

/**
 * IK 求解上下文（骨骼链 / 目标等）。
 * @group 动画
 */
export interface AnimationIKContext {
    /** 当前局部姿态；IK/约束直接修改 */
    pose: AnimationPoseBuffer;
    skeleton: Skeleton;
    /** 骨骼 mesh 空间世界矩阵 */
    boneWorldMatrices: Matrix44[];
    /** 姿态修改后重新计算骨骼世界矩阵 */
    updateWorldMatrices(): void;
}

/**
 * IK 解算器接口。
 * @group 动画
 */
export interface AnimationIKSolver {
    enabled: boolean;
    order: number;
    solve(context: AnimationIKContext): void;
}

/**
 * 动画约束接口（LookAt / Position / Rotation 等）。
 * @group 动画
 */
export interface AnimationConstraint {
    enabled: boolean;
    order: number;
    apply(context: AnimationIKContext): void;
}

const IDENTITY = new Matrix44();
const _inverseParent = new Matrix44();
const _scale = new Vector3(1, 1, 1);
const _translation = new Vector3();
const _parentRotation = new Quaternion();
const _currentRotation = new Quaternion();
const _desiredRotation = new Quaternion();
const _inverseRotation = new Quaternion();
const _delta = new Quaternion();
const _identity = new Quaternion(0, 0, 0, 1);
const _v0 = new Vector3();
const _v1 = new Vector3();
const _v2 = new Vector3();
const _axis = new Vector3();

function clamp(value: number, min: number, max: number): number {
    return value < min ? min : value > max ? max : value;
}

function getWorldPosition(matrix: Matrix44, out: Vector3): Vector3 {
    const e = matrix.elements;
    return out.set(e[12], e[13], e[14]);
}

function getWorldRotation(matrix: Matrix44, out: Quaternion): Quaternion {
    getWorldPosition(matrix, _translation);
    Algebra.DecomposeMat44(matrix, _scale, out, _translation);
    return out;
}

function getParentWorldMatrix(
    context: AnimationIKContext,
    boneIndex: number
): Matrix44 | null {
    const bone = context.skeleton.getBoneByIndex(boneIndex);
    if (!bone) return null;
    if (bone.parentIndex >= 0) {
        return context.boneWorldMatrices[bone.parentIndex] ?? null;
    }
    return context.skeleton.rootParentMatrices[boneIndex] ?? null;
}

/**
 * 把骨骼期望的世界旋转写回局部姿态。
 * influence 会与当前世界旋转做球面插值。
 */
export function setBoneWorldRotation(
    context: AnimationIKContext,
    boneIndex: number,
    desiredWorldRotation: Quaternion,
    influence: number = 1
): void {
    const bone = context.skeleton.getBoneByIndex(boneIndex);
    if (!bone) return;

    const parentWorld = getParentWorldMatrix(context, boneIndex);
    if (parentWorld) {
        getWorldRotation(parentWorld, _parentRotation);
        Algebra.InverseQuat(_parentRotation, _inverseRotation);
    } else {
        Algebra.Copy(_identity, _inverseRotation);
    }

    const currentWorld = context.boneWorldMatrices[boneIndex];
    if (!currentWorld) return;
    getWorldRotation(currentWorld, _currentRotation);

    const t = clamp(influence, 0, 1);
    Algebra.SlerpQuat(_currentRotation, desiredWorldRotation, t, _desiredRotation);
    Algebra.MultiplyQuat(_inverseRotation, _desiredRotation, _desiredRotation);
    Algebra.Normalize(_desiredRotation, _desiredRotation);
    Algebra.Copy(_desiredRotation, context.pose.rotations[boneIndex]);
}

/** 将世界空间目标点转换为骨骼本地位置并写回 pose */
export function setBoneWorldPosition(
    context: AnimationIKContext,
    boneIndex: number,
    target: Vector3,
    influence: number = 1
): void {
    const bone = context.skeleton.getBoneByIndex(boneIndex);
    if (!bone) return;

    const parentWorld = getParentWorldMatrix(context, boneIndex) ?? IDENTITY;
    Algebra.InvertAffine(parentWorld, _inverseParent);
    const e = _inverseParent.elements;
    const tx = target.x;
    const ty = target.y;
    const tz = target.z;
    _v0.set(
        e[0] * tx + e[4] * ty + e[8] * tz + e[12],
        e[1] * tx + e[5] * ty + e[9] * tz + e[13],
        e[2] * tx + e[6] * ty + e[10] * tz + e[14]
    );

    Algebra.Lerp(
        context.pose.positions[boneIndex],
        _v0,
        clamp(influence, 0, 1),
        context.pose.positions[boneIndex]
    );
}

function alignVectors(from: Vector3, to: Vector3, out: Quaternion): boolean {
    const fromLength = Algebra.Normalize(from, _v0);
    const toLength = Algebra.Normalize(to, _v1);
    if (fromLength <= 1e-9 || toLength <= 1e-9) return false;

    const dot = clamp(Algebra.Dot(_v0, _v1), -1, 1);
    if (dot > 0.999999) {
        Algebra.Copy(_identity, out);
        return true;
    }
    if (dot < -0.999999) {
        Algebra.Set3(_axis, 0, 1, 0);
        Algebra.AxisAngleToQuat(_axis, Math.PI, out);
        return true;
    }
    Algebra.Cross(_v0, _v1, _axis);
    const axisLength = Algebra.Normalize(_axis, _axis);
    if (axisLength <= 1e-9) return false;
    Algebra.AxisAngleToQuat(_axis, Math.acos(dot), out);
    return true;
}


/**
 * CCD（循环坐标下降）IK 解算器配置。
 * @group 动画
 */
export interface CCDIKSolverConfig {
    chain: Array<number | string>;
    /** mesh 空间目标点 */
    target: Vector3;
    maxIterations?: number;
    tolerance?: number;
    influence?: number;
    enabled?: boolean;
    order?: number;
}

/** 循环坐标下降 IK，适用于任意骨骼链 */
export class CCDIKSolver implements AnimationIKSolver {
    public enabled: boolean;
    public order: number;
    public readonly chain: Array<number | string>;
    public readonly target: Vector3;
    public maxIterations: number;
    public tolerance: number;
    public influence: number;

    constructor(config: CCDIKSolverConfig) {
        this.chain = config.chain.slice();
        this.target = config.target;
        this.maxIterations = Math.max(1, config.maxIterations ?? 12);
        this.tolerance = Math.max(1e-6, config.tolerance ?? 1e-3);
        this.influence = clamp(config.influence ?? 1, 0, 1);
        this.enabled = config.enabled ?? true;
        this.order = config.order ?? 0;
    }

    protected resolveChain(skeleton: Skeleton): number[] {
        const result: number[] = [];
        for (const item of this.chain) {
            const bone = typeof item === 'number'
                ? skeleton.getBoneByIndex(item)
                : skeleton.getBoneByName(item);
            if (bone) result.push(bone.index);
        }
        return result;
    }

    public solve(context: AnimationIKContext): void {
        if (!this.enabled || this.influence <= 0) return;
        const chain = this.resolveChain(context.skeleton);
        if (chain.length < 2) return;

        const endIndex = chain[chain.length - 1];
        const target = this.target;

        for (let iteration = 0; iteration < this.maxIterations; iteration++) {
            for (let i = chain.length - 2; i >= 0; i--) {
                const jointIndex = chain[i];
                const endMatrix = context.boneWorldMatrices[endIndex];
                const jointMatrix = context.boneWorldMatrices[jointIndex];
                if (!endMatrix || !jointMatrix) continue;

                getWorldPosition(endMatrix, _v2);
                getWorldPosition(jointMatrix, _v0);
                Algebra.Sub(target, _v0, _v1);
                Algebra.Sub(_v2, _v0, _v2);

                if (!alignVectors(_v2, _v1, _delta)) continue;
                if (this.influence < 1) {
                    Algebra.SlerpQuat(_identity, _delta, this.influence, _delta);
                }

                getWorldRotation(jointMatrix, _currentRotation);
                Algebra.MultiplyQuat(_delta, _currentRotation, _desiredRotation);
                setBoneWorldRotation(context, jointIndex, _desiredRotation, 1);
                context.updateWorldMatrices();
            }

            const endMatrix = context.boneWorldMatrices[endIndex];
            if (!endMatrix) break;
            getWorldPosition(endMatrix, _v2);
            if (Algebra.Distance(_v2, target) <= this.tolerance) break;
        }
    }
}

/** 两点 IK：CCD 的专用封装，适用于手臂/腿部 */
export class TwoBoneIK extends CCDIKSolver {
    constructor(config: Omit<CCDIKSolverConfig, 'maxIterations'> & { maxIterations?: number }) {
        super({ maxIterations: 8, ...config });
    }
}


/**
 * FABRIK IK 解算器配置（继承 CCD 基础配置）。
 * @group 动画
 */
export interface FABRIKSolverConfig extends CCDIKSolverConfig {
    maxIterations?: number;
}

/** FABRIK：位置迭代 + 关节旋转回写 */
export class FABRIKSolver implements AnimationIKSolver {
    public enabled: boolean;
    public order: number;
    public readonly chain: Array<number | string>;
    public readonly target: Vector3;
    public maxIterations: number;
    public tolerance: number;
    public influence: number;

    private readonly _positions: Vector3[] = [];

    constructor(config: FABRIKSolverConfig) {
        this.chain = config.chain.slice();
        this.target = config.target;
        this.maxIterations = Math.max(1, config.maxIterations ?? 10);
        this.tolerance = Math.max(1e-6, config.tolerance ?? 1e-3);
        this.influence = clamp(config.influence ?? 1, 0, 1);
        this.enabled = config.enabled ?? true;
        this.order = config.order ?? 0;
    }

    private _resolveChain(skeleton: Skeleton): number[] {
        const result: number[] = [];
        for (const item of this.chain) {
            const bone = typeof item === 'number'
                ? skeleton.getBoneByIndex(item)
                : skeleton.getBoneByName(item);
            if (bone) result.push(bone.index);
        }
        return result;
    }

    public solve(context: AnimationIKContext): void {
        if (!this.enabled || this.influence <= 0) return;
        const chain = this._resolveChain(context.skeleton);
        const count = chain.length;
        if (count < 2) return;

        while (this._positions.length < count) this._positions.push(new Vector3());
        const positions = this._positions;

        for (let i = 0; i < count; i++) {
            const matrix = context.boneWorldMatrices[chain[i]];
            if (!matrix) return;
            getWorldPosition(matrix, positions[i]);
        }

        const lengths: number[] = [];
        let totalLength = 0;
        for (let i = 0; i < count - 1; i++) {
            const length = Algebra.Distance(positions[i], positions[i + 1]);
            lengths.push(length);
            totalLength += length;
        }

        const root = new Vector3().set(positions[0].x, positions[0].y, positions[0].z);
        const target = this.target;
        const targetDistance = Algebra.Distance(root, target);

        if (targetDistance > totalLength) {
            // 不可达：沿目标方向伸直
            Algebra.Sub(target, root, _v0);
            Algebra.Normalize(_v0, _v0);
            for (let i = 1; i < count; i++) {
                Algebra.Copy(positions[i - 1], positions[i]);
                positions[i].x += _v0.x * lengths[i - 1];
                positions[i].y += _v0.y * lengths[i - 1];
                positions[i].z += _v0.z * lengths[i - 1];
            }
        } else {
            for (let iteration = 0; iteration < this.maxIterations; iteration++) {
                positions[count - 1].set(target.x, target.y, target.z);

                // backward
                for (let i = count - 2; i >= 0; i--) {
                    Algebra.Sub(positions[i], positions[i + 1], _v0);
                    Algebra.Normalize(_v0, _v0);
                    positions[i].set(
                        positions[i + 1].x + _v0.x * lengths[i],
                        positions[i + 1].y + _v0.y * lengths[i],
                        positions[i + 1].z + _v0.z * lengths[i]
                    );
                }

                // forward
                positions[0].set(root.x, root.y, root.z);
                for (let i = 0; i < count - 1; i++) {
                    Algebra.Sub(positions[i + 1], positions[i], _v0);
                    Algebra.Normalize(_v0, _v0);
                    positions[i + 1].set(
                        positions[i].x + _v0.x * lengths[i],
                        positions[i].y + _v0.y * lengths[i],
                        positions[i].z + _v0.z * lengths[i]
                    );
                }

                if (Algebra.Distance(positions[count - 1], target) <= this.tolerance) {
                    break;
                }
            }
        }

        // 将位置结果转换为旋转并写回
        for (let i = 0; i < count - 1; i++) {
            const jointIndex = chain[i];
            const nextIndex = chain[i + 1];
            const jointMatrix = context.boneWorldMatrices[jointIndex];
            const nextMatrix = context.boneWorldMatrices[nextIndex];
            if (!jointMatrix || !nextMatrix) continue;

            getWorldPosition(jointMatrix, _v0);
            getWorldPosition(nextMatrix, _v1);
            Algebra.Sub(_v1, _v0, _v2);
            Algebra.Sub(positions[i + 1], positions[i], _v1);
            if (!alignVectors(_v2, _v1, _delta)) continue;
            if (this.influence < 1) {
                Algebra.SlerpQuat(_identity, _delta, this.influence, _delta);
            }
            getWorldRotation(jointMatrix, _currentRotation);
            Algebra.MultiplyQuat(_delta, _currentRotation, _desiredRotation);
            setBoneWorldRotation(context, jointIndex, _desiredRotation, 1);
            context.updateWorldMatrices();
        }
    }
}


/**
 * LookAt 约束配置。
 * @group 动画
 */
export interface LookAtConstraintConfig {
    bone: number | string;
    /** mesh 空间目标点 */
    target: Vector3;
    /** 骨骼本地前向轴，默认 +Z */
    forwardAxis?: Vector3;
    influence?: number;
    enabled?: boolean;
    order?: number;
}

/** 让骨骼前向轴始终朝向目标 */
export class LookAtConstraint implements AnimationConstraint {
    public enabled: boolean;
    public order: number;
    public readonly bone: number | string;
    public readonly target: Vector3;
    public readonly forwardAxis: Vector3;
    public influence: number;

    constructor(config: LookAtConstraintConfig) {
        this.bone = config.bone;
        this.target = config.target;
        this.forwardAxis = config.forwardAxis
            ? new Vector3(config.forwardAxis.x, config.forwardAxis.y, config.forwardAxis.z)
            : new Vector3(0, 0, 1);
        this.influence = clamp(config.influence ?? 1, 0, 1);
        this.enabled = config.enabled ?? true;
        this.order = config.order ?? 0;
    }

    public apply(context: AnimationIKContext): void {
        if (!this.enabled || this.influence <= 0) return;
        const bone = typeof this.bone === 'number'
            ? context.skeleton.getBoneByIndex(this.bone)
            : context.skeleton.getBoneByName(this.bone);
        if (!bone) return;

        const matrix = context.boneWorldMatrices[bone.index];
        if (!matrix) return;

        getWorldPosition(matrix, _v0);
        Algebra.Sub(this.target, _v0, _v1);
        if (Algebra.Normalize(_v1, _v1) <= 1e-9) return;

        getWorldRotation(matrix, _currentRotation);
        Algebra.RotateVecByQuat(this.forwardAxis, _currentRotation, _v2);
        if (!alignVectors(_v2, _v1, _delta)) return;
        if (this.influence < 1) {
            Algebra.SlerpQuat(_identity, _delta, this.influence, _delta);
        }

        Algebra.MultiplyQuat(_delta, _currentRotation, _desiredRotation);
        setBoneWorldRotation(context, bone.index, _desiredRotation, 1);
        context.updateWorldMatrices();
    }
}

/**
 * 位置约束配置。
 * @group 动画
 */
export interface PositionConstraintConfig {
    bone: number | string;
    /** mesh 空间目标点 */
    target: Vector3;
    influence?: number;
    enabled?: boolean;
    order?: number;
}

/** 将骨骼世界位置约束到目标点（会改变骨骼本地平移） */
export class PositionConstraint implements AnimationConstraint {
    public enabled: boolean;
    public order: number;
    public readonly bone: number | string;
    public readonly target: Vector3;
    public influence: number;

    constructor(config: PositionConstraintConfig) {
        this.bone = config.bone;
        this.target = config.target;
        this.influence = clamp(config.influence ?? 1, 0, 1);
        this.enabled = config.enabled ?? true;
        this.order = config.order ?? 0;
    }

    public apply(context: AnimationIKContext): void {
        if (!this.enabled || this.influence <= 0) return;
        const bone = typeof this.bone === 'number'
            ? context.skeleton.getBoneByIndex(this.bone)
            : context.skeleton.getBoneByName(this.bone);
        if (!bone) return;
        setBoneWorldPosition(context, bone.index, this.target, this.influence);
        context.updateWorldMatrices();
    }
}

/**
 * 旋转约束配置。
 * @group 动画
 */
export interface RotationConstraintConfig {
    bone: number | string;
    /** 世界空间目标旋转 */
    target: Quaternion;
    influence?: number;
    enabled?: boolean;
    order?: number;
}

/** 将骨骼世界旋转约束到目标旋转 */
export class RotationConstraint implements AnimationConstraint {
    public enabled: boolean;
    public order: number;
    public readonly bone: number | string;
    public readonly target: Quaternion;
    public influence: number;

    constructor(config: RotationConstraintConfig) {
        this.bone = config.bone;
        this.target = config.target;
        this.influence = clamp(config.influence ?? 1, 0, 1);
        this.enabled = config.enabled ?? true;
        this.order = config.order ?? 0;
    }

    public apply(context: AnimationIKContext): void {
        if (!this.enabled || this.influence <= 0) return;
        const bone = typeof this.bone === 'number'
            ? context.skeleton.getBoneByIndex(this.bone)
            : context.skeleton.getBoneByName(this.bone);
        if (!bone) return;
        setBoneWorldRotation(context, bone.index, this.target, this.influence);
        context.updateWorldMatrices();
    }
}
