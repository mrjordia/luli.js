import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';
import * as Algebra from '../math/algebra';
import { AnimationPoseBuffer, AnimationQuaternionBlend } from './animation-pose-buffer';

/**
 * 骨骼局部姿态快照，复用 AnimationPoseBuffer 的数据结构。
 *
 * 用于 snapshot 淡入：在过渡开始时冻结当前最终姿态（包含层、加法、IK 等结果），
 * 再按 alpha 从快照混合到目标姿态。
 */
export class AnimationPoseSnapshot extends AnimationPoseBuffer {
    constructor(boneCount: number) {
        super();
        this.ensureCapacity(Math.max(0, Math.floor(boneCount)));
    }

    /** 从当前局部姿态复制一份快照 */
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
     * 将快照按 alpha 混合到 out：
     * alpha = 0 输出快照，alpha = 1 保持当前 out，中间做 lerp / slerp。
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
