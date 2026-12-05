import { ASSET_TYPE } from '../asset-types';
import { AbstractValueAsset } from './abstract-value-asset';

/** JSON 资产；data 为 JSON.parse 的结果。 */
export class JsonAsset<T = unknown> extends AbstractValueAsset {
    public readonly assetType = ASSET_TYPE.JSON;
    private _data: T;

    constructor(data: T) {
        super();
        this._data = data;
    }

    public get data(): T { return this._data; }

    public destroy(): void {
        this._data = undefined as unknown as T;
    }
}
