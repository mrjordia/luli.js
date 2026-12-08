import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';
import * as Algebra from '../math/algebra';
import { AnimationPoseBuffer, AnimationQuaternionBlend } from './animation-pose-buffer';

/**
 * 骨骼局部姿态快照，复用 {@link AnimationPoseBuffer} 的数据结构。
 *
 * @remarks
 * 用于 snapshot 淡入：在过渡开始时冻结当前最终姿态（包含层、加法、IK 等结果），
 * 再按 alpha 从快照混合到目标姿态。
 * @group 动画
 */
export class AnimationPoseSnapshot extends AnimationPoseBuffer {
    /**
     * @param boneCount 骨骼数量（快照容量，按此预分配姿态缓冲）
     */
    constructor(boneCount: number) {
        super();
        this.ensureCapacity(Math.max(0, Math.floor(boneCount)));
    }

    /**
     * 从当前局部姿态复制一份快照。
     *
     * @remarks
     * 会先把内部缓冲扩容到 `boneCount`，随后按两者的较小值逐骨拷贝位置 / 旋转 / 缩放。
     * @param positions 每根骨骼的局部位移（源）
     * @param rotations 每根骨骼的局部旋转（源）
     * @param scales 每根骨骼的局部缩放（源）
     * @param boneCount 当前骨骼数量
     */
    public capture(
        positions: ReadonlyArray<Vector3>,
        rotations: ReadonlyArray<Quaternion>,
        scales: ReadonlyArray<Vector3>,
        boneCount: number
    ): void {
        this.ensureCapacity(boneCount);
        const count = Math.min(boneCount, this.boneCount);
        for (let i = 0; i < count; i++) {
            Algebra.Copy(positions[i], this.positions[i]);
            Algebra.Copy(rotations[i], this.rotations[i]);
            Algebra.Copy(scales[i], this.scales[i]);
        }
    }

    /**
     * 将快照按 alpha 混合到 `out`。
     *
     * @remarks
     * `alpha = 0` 完全输出快照，`alpha = 1` 保持当前 `out` 不变，中间做 lerp / slerp 过渡；
     * 旋转按 `quaternionBlend` 采用球面插值（`slerp`）或归一化线性插值（`nlerp`）。
     * @param outPositions 目标姿态的位移（就地混合）
     * @param outRotations 目标姿态的旋转（就地混合）
     * @param outScales 目标姿态的缩放（就地混合）
     * @param alpha 混合系数（`[0, 1]`：0 = 快照，1 = 当前 `out`）
     * @param boneCount 当前骨骼数量
     * @param quaternionBlend 四元数插值方式，默认 `slerp`
     */
    public applyTo(
        outPositions: ReadonlyArray<Vector3>,
        outRotations: ReadonlyArray<Quaternion>,
        outScales: ReadonlyArray<Vector3>,
        alpha: number,
        boneCount: number,
        quaternionBlend: AnimationQuaternionBlend = 'slerp'
    ): void {
        const t = alpha <= 0 ? 0 : alpha >= 1 ? 1 : alpha;
        if (t >= 1) return;

        const count = Math.min(boneCount, this.boneCount);
        for (let i = 0; i < count; i++) {
            Algebra.Lerp(this.positions[i], outPositions[i], t, outPositions[i] as Vector3);
            if (quaternionBlend === 'nlerp') {
                const out = outRotations[i] as Quaternion;
                const a = this.rotations[i].elements;
                const b = out.elements;
                const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
                const sign = dot < 0 ? -1 : 1;
                for (let c = 0; c < 4; c++) b[c] = a[c] + (b[c] * sign - a[c]) * t;
                Algebra.Normalize(out, out);
            } else {
                Algebra.SlerpQuat(this.rotations[i], outRotations[i], t, outRotations[i] as Quaternion);
            }
            Algebra.Lerp(this.scales[i], outScales[i], t, outScales[i] as Vector3);
        }
    }
}
