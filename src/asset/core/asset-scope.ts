import type { Asset } from '../asset-types';
import type { AssetScope } from '../asset-scope';

/**
 * AssetScope 的默认实现。
 * 统一入口与分散入口共用；释放顺序为后进先出，单个资产失败不影响其余资产。
 */
export class AssetScopeImpl implements AssetScope {
    private readonly _assets: Asset[] = [];
    private _released = false;

    constructor(public readonly name: string) { }

    public get size(): number { return this._assets.length; }

    public add<T extends Asset>(asset: T): T {
        if (this._released) {
            throw new Error(`[AssetScope] ${this.name} 已释放，不能继续 add`);
        }
        asset.retain();
        this._assets.push(asset);
        return asset;
    }

    public has(asset: Asset): boolean {
        return this._assets.includes(asset);
    }

    public remove(asset: Asset): void {
        const index = this._assets.indexOf(asset);
        if (index < 0) return;
        this._assets.splice(index, 1);
        asset.release();
    }

    public release(): void {
        if (this._released) return;
        this._released = true;

        for (let i = this._assets.length - 1; i >= 0; i--) {
            try {
                this._assets[i].release();
            } catch (error) {
                console.warn(`[AssetScope] ${this.name} 释放资产失败`, error);
            }
        }
        this._assets.length = 0;
    }
}

/**
 * 创建资产作用域（用于批量持有 / 释放与隔离）。
 * @param name 作用域名称（调试用）
 * @returns 新建的资产作用域
 * @group 资产
 */
export function createAssetScope(name: string): AssetScope {
    return new AssetScopeImpl(name);
}
