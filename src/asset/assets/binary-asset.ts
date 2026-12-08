import { ASSET_TYPE } from '../asset-types';
import { AbstractValueAsset } from './abstract-value-asset';

/**
 * 二进制资产：包装一段原始 `ArrayBuffer`（无 GPU / 媒体句柄）。
 * @group 资产
 */
export class BinaryAsset extends AbstractValueAsset {
    /** 资产类型（固定为 `BINARY`）。 */
    public readonly assetType = ASSET_TYPE.BINARY;
    private _buffer: ArrayBuffer;

    /**
     * @param buffer 原始二进制数据
     */
    constructor(buffer: ArrayBuffer) {
        super();
        this._buffer = buffer;
    }

    /**
     * 原始二进制数据。
     * @returns 资产持有的 `ArrayBuffer`
     */
    public get buffer(): ArrayBuffer { return this._buffer; }

    /**
     * 数据字节长度。
     * @returns 字节数
     */
    public get byteLength(): number { return this._buffer.byteLength; }

    /** 释放对数据的引用（置为空 `ArrayBuffer`）。 */
    public destroy(): void {
        this._buffer = new ArrayBuffer(0);
    }
}
