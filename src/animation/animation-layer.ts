import { ANIMATION_BLEND_MODE } from '../constant';

/**
 * 骨骼遮罩：Set 表示仅影响指定骨骼；函数形式可自定义判定（骨骼索引 + 骨骼名称）
 */
export type AnimationBoneMask =
    | Set<number>
    | ((boneIndex: number, boneName: string) => boolean);

/**
 * 动画层配置。
 * @group 动画
 */
export interface AnimationLayerConfig {
    /** 层名称 */
    name: string;
    /** 层权重，0~1，默认 1 */
    weight?: number;
    /** 混合模式，默认 NORMAL */
    blendMode?: ANIMATION_BLEND_MODE;
    /** 层排序，越小越先应用，默认 0 */
    order?: number;
    /** 骨骼遮罩，未设置表示影响全部骨骼 */
    boneMask?: number[] | Set<number> | ((boneIndex: number, boneName: string) => boolean) | null;
}

/**
 * AnimationLayer：动画分层，例如基础动作层 + 上半身叠加层
 * NORMAL 层会按权重把层内动画姿态混合到当前姿态；
 * ADDITIVE 层会把层内动画相对绑定姿态的差值叠加到当前姿态。
 */
export class AnimationLayer {
    public readonly name: string;
    public weight: number;
    public blendMode: ANIMATION_BLEND_MODE;
    public order: number;
    private _boneMask: AnimationBoneMask | null;

    constructor(config: AnimationLayerConfig) {
        this.name = config.name;
        this.weight = Number.isFinite(config.weight) ? Math.max(0, config.weight!) : 1;
        this.blendMode = config.blendMode ?? ANIMATION_BLEND_MODE.NORMAL;
        this.order = Number.isFinite(config.order) ? config.order! : 0;
        this._boneMask = this._normalizeMask(config.boneMask ?? null);
    }

    public get boneMask(): AnimationBoneMask | null {
        return this._boneMask;
    }

    /** 设置骨骼遮罩，传 null 表示影响全部骨骼 */
    public setBoneMask(mask: number[] | Set<number> | ((boneIndex: number, boneName: string) => boolean) | null): this {
        this._boneMask = this._normalizeMask(mask);
        return this;
    }

    /** 追加需要遮罩的骨骼索引（会覆盖函数形式的遮罩） */
    public maskBone(...boneIndices: number[]): this {
        const mask = this._ensureSetMask();
        boneIndices.forEach(index => mask.add(index));
        return this;
    }

    /** 取消单个骨骼的遮罩 */
    public unmaskBone(boneIndex: number): this {
        if (this._boneMask instanceof Set) {
            this._boneMask.delete(boneIndex);
        }
        return this;
    }

    /**
     * 遮罩某根骨骼及其全部子骨骼，适合“上半身挥手”这类需求
     * @param bones 骨骼数组（Skeleton.bones）
     * @param rootBoneIndex 根骨骼索引
     */
    public maskBoneAndDescendants(
        bones: ReadonlyArray<{ index: number; parentIndex: number }>,
        rootBoneIndex: number
    ): this {
        const mask = this._ensureSetMask();
        const collect = (index: number) => {
            mask.add(index);
            for (let i = 0; i < bones.length; i++) {
                if (bones[i].parentIndex === index) {
                    collect(bones[i].index);
                }
            }
        };
        collect(rootBoneIndex);
        return this;
    }

    /** 清空骨骼遮罩，恢复为影响全部骨骼 */
    public clearBoneMask(): this {
        this._boneMask = null;
        return this;
    }

    /** 判断指定骨骼是否受本层影响 */
    public affectsBone(boneIndex: number, boneName: string): boolean {
        if (!this._boneMask) return true;
        if (typeof this._boneMask === 'function') {
            return this._boneMask(boneIndex, boneName);
        }
        return this._boneMask.has(boneIndex);
    }



    private _normalizeMask(
        mask: number[] | Set<number> | ((boneIndex: number, boneName: string) => boolean) | null
    ): AnimationBoneMask | null {
        if (!mask) return null;
        if (mask instanceof Set) return mask;
        if (typeof mask === 'function') return mask;
        return new Set(mask);
    }

    private _ensureSetMask(): Set<number> {
        if (!(this._boneMask instanceof Set)) {
            this._boneMask = new Set<number>();
        }
        return this._boneMask;
    }
}
