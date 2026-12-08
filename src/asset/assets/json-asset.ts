import { ASSET_TYPE } from '../asset-types';
import { AbstractValueAsset } from './abstract-value-asset';

/**
 * JSON 资产：包装 `JSON.parse` 的结果（无 GPU / 媒体句柄）。
 *
 * @remarks
 * 泛型 `T` 为解析后数据的类型，通过 {@link JsonAsset.data} 读取。
 * @typeParam T 解析后的数据类型，默认 `unknown`
 * @group 资产
 */
export class JsonAsset<T = unknown> extends AbstractValueAsset {
    /** 资产类型（固定为 `JSON`）。 */
    public readonly assetType = ASSET_TYPE.JSON;
    private _data: T;

    /**
     * @param data 已解析的 JSON 数据
     */
    constructor(data: T) {
        super();
        this._data = data;
    }

    /**
     * 解析后的 JSON 数据。
     * @returns 资产持有的数据
     */
    public get data(): T { return this._data; }

    /** 释放对数据的引用（置为 `undefined`）。 */
    public destroy(): void {
        this._data = undefined as unknown as T;
    }
}
