import { Bone } from './bone';
import { Matrix44 } from '../math/matrix44';

/** 骨架Skeleton，管理全套骨骼层级 */
export class Skeleton {
    public bones: Bone[];
    public rootBoneIndex: number;
    /**
     * 根骨骼的父空间矩阵，按骨骼索引存放。
     * 用于把骨骼世界矩阵从“骨骼根父节点空间”转换到“蒙皮网格节点空间”。
     * 非根骨骼项通常为单位矩阵；未设置时视为单位矩阵。
     */
    public rootParentMatrices: Matrix44[];

    constructor() {
        this.bones = [];
        this.rootBoneIndex = -1;
        this.rootParentMatrices = [];
    }

    public addBone(bone: Bone): void {
        this.bones.push(bone);
    }

    public getBoneByName(name: string): Bone | null {
        return this.bones.find(b => b.name === name) ?? null;
    }

    public getBoneByIndex(idx: number): Bone | null {
        return this.bones[idx] ?? null;
    }

    /** 通过 glTF node 索引查找骨骼 */
    public getBoneByNodeIndex(nodeIndex: number): Bone | null {
        return this.bones.find(b => b.nodeIndex === nodeIndex) ?? null;
    }

    public getBoneCount(): number {
        return this.bones.length;
    }

    /**
     * 校验骨骼是否按“父先于子”的拓扑顺序排列。
     * AnimationSystem 按数组顺序累乘世界矩阵，因此要求 parentIndex < index。
     * 校验失败时仅告警，不自动重排（重排会使动画轨道中的骨骼索引失效）。
     */
    public validateBoneOrder(): boolean {
        let valid = true;
        for (let i = 0; i < this.bones.length; i++) {
            const parentIndex = this.bones[i].parentIndex;
            if (parentIndex >= i) {
                console.warn(
                    `[Skeleton] 骨骼 ${this.bones[i].name}(${i}) 的父骨骼索引 ${parentIndex} ` +
                    '不小于自身索引，世界矩阵可能计算错误'
                );
                valid = false;
            }
        }
        return valid;
    }
}