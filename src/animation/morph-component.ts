import { Component, ComponentConfig } from '../core/component';
import { COMPONENT_TYPE } from '../constant';
import type { AbstractGeometry } from '../geometry/abstract-geometry';

/**
 * Morph target 权重组件。
 *
 * 当前实现使用 CPU morph：权重变化时重算顶点并更新现有 vertex buffer。
 * 一个 geometry 可被多个实例共享，因此 MorphComponent 的权重是实例级状态。
 */
export interface MorphComponentConfig extends ComponentConfig {
    /** 几何体是否是本实例独占（由 morph 克隆产生），销毁组件时一并释放 */
    ownsGeometry?: boolean;
}

/**
 * 变形（Morph）目标组件：管理多个 morph target 的权重与形变。
 * @group 动画
 */
export class MorphComponent extends Component {
    public readonly geometry: AbstractGeometry;
    public readonly weights: Float32Array;
    private readonly _ownsGeometry: boolean;
    private _dirty = true;

    constructor(geometry: AbstractGeometry, config: MorphComponentConfig = {}) {
        super(COMPONENT_TYPE.MORPH, config);
        this.geometry = geometry;
        this.weights = new Float32Array(geometry.morphTargetCount);
        this._ownsGeometry = config.ownsGeometry ?? false;
    }

    public get morphTargetCount(): number {
        return this.geometry.morphTargetCount;
    }

    public getWeight(index: number): number {
        return this.weights[index] ?? 0;
    }

    public setWeight(index: number, value: number): void {
        if (index < 0 || index >= this.weights.length) return;
        const safe = Number.isFinite(value) ? value : 0;
        if (this.weights[index] === safe) return;
        this.weights[index] = safe;
        this._dirty = true;
    }

    public setWeights(values: ArrayLike<number>): void {
        const count = Math.min(this.weights.length, values.length);
        let changed = false;
        for (let i = 0; i < count; i++) {
            const value = Number.isFinite(values[i]) ? values[i] : 0;
            if (this.weights[i] !== value) {
                this.weights[i] = value;
                changed = true;
            }
        }
        if (changed) this._dirty = true;
    }

    /** 标记权重需要应用（直接修改 weights 数组后调用） */
    public markDirty(): void {
        this._dirty = true;
    }

    /** 将当前权重应用到 geometry；无变化时跳过 */
    public apply(): void {
        if (!this._dirty) return;
        this.geometry.applyMorphWeights(this.weights);
        this._dirty = false;
    }

    public destroy(): void {
        this.weights.fill(0);
        this._dirty = false;
        if (this._ownsGeometry) {
            this.geometry.destroy();
        }
        super.destroy();
    }
}
