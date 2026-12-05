import { ASSET_TYPE } from '../asset-types';
import { AbstractValueAsset } from './abstract-value-asset';

/** 二进制资产。 */
export class BinaryAsset extends AbstractValueAsset {
    public readonly assetType = ASSET_TYPE.BINARY;
    private _buffer: ArrayBuffer;

    constructor(buffer: ArrayBuffer) {
        super();
        this._buffer = buffer;
    }

    public get buffer(): ArrayBuffer { return this._buffer; }

    public get byteLength(): number { return this._buffer.byteLength; }

    public destroy(): void {
        this._buffer = new ArrayBuffer(0);
    }
}
