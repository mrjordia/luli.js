import { Bone } from './bone';
import { Matrix44 } from '../math/matrix44';

/**
 * 骨架（Skeleton）：管理整套骨骼层级。
 *
 * @remarks
 * 骨骼以数组存储，要求「父索引 < 自身索引」的拓扑（父先于子）顺序，
 * 以便 `AnimationSystem` 按顺序累乘世界矩阵；可用 {@link Skeleton.validateBoneOrder} 校验。
 * @group 动画
 */
export class Skeleton {
    /** 全部骨骼（要求父先于子的拓扑顺序）。 */
    public bones: Bone[];
    /** 根骨骼索引（`-1` 表示未设置）。 */
    public rootBoneIndex: number;
    /**
     * 根骨骼的父空间矩阵，按骨骼索引存放。
     * 用于把骨骼世界矩阵从“骨骼根父节点空间”转换到“蒙皮网格节点空间”。
     * 非根骨骼项通常为单位矩阵；未设置时视为单位矩阵。
     */
    public rootParentMatrices: Matrix44[];

    /** 创建一个空骨架（无骨骼）。 */
    constructor() {
        this.bones = [];
        this.rootBoneIndex = -1;
        this.rootParentMatrices = [];
    }

    /**
     * 追加一根骨骼。
     * @param bone 待添加的骨骼（应保持父先于子的顺序）
     */
    public addBone(bone: Bone): void {
        this.bones.push(bone);
    }

    /**
     * 按名称查找骨骼。
     * @param name 骨骼名称
     * @returns 匹配的骨骼；未找到返回 null
     */
    public getBoneByName(name: string): Bone | null {
        return this.bones.find(b => b.name === name) ?? null;
    }

    /**
     * 按索引查找骨骼。
     * @param idx 骨骼索引
     * @returns 对应骨骼；越界返回 null
     */
    public getBoneByIndex(idx: number): Bone | null {
        return this.bones[idx] ?? null;
    }

    /**
     * 通过 glTF 节点索引查找骨骼。
     * @param nodeIndex glTF 节点索引
     * @returns 匹配的骨骼；未找到返回 null
     */
    public getBoneByNodeIndex(nodeIndex: number): Bone | null {
        return this.bones.find(b => b.nodeIndex === nodeIndex) ?? null;
    }

    /**
     * 骨骼数量。
     * @returns 骨骼总数
     */
    public getBoneCount(): number {
        return this.bones.length;
    }

    /**
     * 校验骨骼是否按“父先于子”的拓扑顺序排列。
     * AnimationSystem 按数组顺序累乘世界矩阵，因此要求 parentIndex < index。
     * 校验失败时仅告警，不自动重排（重排会使动画轨道中的骨骼索引失效）。
     * @returns 顺序合法返回 `true`，否则返回 `false`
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