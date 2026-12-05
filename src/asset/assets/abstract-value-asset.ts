import type { Asset, ASSET_TYPE } from '../asset-types';

/**
 * 轻量值资产基类。
 * 用于 Text / Json / Binary 这类没有 GPU/媒体句柄的资产。
 *
 * 注意：通过 AssetStore 加载时，retain/release 会被 Store 覆盖；
 * 该类内部计数只用于直接 new / 无 Store 的简单场景。
 */
export abstract class AbstractValueAsset implements Asset {
    public assetKey = '';
    public abstract readonly assetType: ASSET_TYPE;

    private _refCount = 0;

    public get refCount(): number { return this._refCount; }

    public retain(): this {
        this._refCount++;
        return this;
    }

    public release(): void {
        if (this._refCount > 0) this._refCount--;
        if (this._refCount === 0) this.destroy();
    }

    public abstract destroy(): void;
}
