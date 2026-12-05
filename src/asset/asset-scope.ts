import type { Asset } from './asset-types';

/**
 * 资源作用域。
 *
 * 设计决策：AssetScope 位于共享核心层，统一入口与各类型 Loader 都能使用，
 * 不依赖 AssetSystem，避免分散入口被迫引入全局门面。
 *
 * 引用规则：
 * - add(asset) 内部 retain；
 * - release() 逐个 release；
 * - release() 之后 scope 不可复用。
 */
export interface AssetScope {
    readonly name: string;
    /** 当前持有的资产数量 */
    readonly size: number;
    add<T extends Asset>(asset: T): T;
    /** 是否已持有该资产 */
    has(asset: Asset): boolean;
    /** 释放并移除单个资产；未持有时为 no-op */
    remove(asset: Asset): void;
    release(): void;
}
