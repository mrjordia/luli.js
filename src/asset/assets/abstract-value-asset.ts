import type { Asset, ASSET_TYPE } from '../asset-types';

/**
 * 轻量值资产基类（实现 {@link Asset}）。
 *
 * @remarks
 * 用于 Text / Json / Binary 这类没有 GPU / 媒体句柄的资产。
 * 通过 `AssetStore` 加载时 `retain` / `release` 会被 Store 覆盖；
 * 该类内部计数只用于直接 `new` / 无 Store 的简单场景。
 * @group 资产
 */
export abstract class AbstractValueAsset implements Asset {
    /** 资产唯一键（由 AssetStore 或调用方设置）。 */
    public assetKey = '';
    /** 资产类型（由子类固定）。 */
    public abstract readonly assetType: ASSET_TYPE;

    private _refCount = 0;

    /** 当前引用计数。 */
    public get refCount(): number { return this._refCount; }

    /**
     * 增加一次引用。
     * @returns 自身，支持链式调用
     */
    public retain(): this {
        this._refCount++;
        return this;
    }

    /**
     * 释放一次引用；计数归零时调用 {@link AbstractValueAsset.destroy}。
     */
    public release(): void {
        if (this._refCount > 0) this._refCount--;
        if (this._refCount === 0) this.destroy();
    }

    /** 释放资产内部资源（引用归零时调用）。 */
    public abstract destroy(): void;
}
