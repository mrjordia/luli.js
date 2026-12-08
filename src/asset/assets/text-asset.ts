import { ASSET_TYPE } from '../asset-types';
import { AbstractValueAsset } from './abstract-value-asset';

/**
 * 文本资产：包装一段字符串（无 GPU / 媒体句柄）。
 * @group 资产
 */
export class TextAsset extends AbstractValueAsset {
    /** 资产类型（固定为 `TEXT`）。 */
    public readonly assetType = ASSET_TYPE.TEXT;
    private _text: string;

    /**
     * @param text 文本内容
     */
    constructor(text: string) {
        super();
        this._text = text;
    }

    /**
     * 文本内容。
     * @returns 资产持有的字符串
     */
    public get text(): string { return this._text; }

    /**
     * 返回文本内容（便于隐式字符串化）。
     * @returns 文本内容
     */
    public toString(): string { return this._text; }

    /** 释放对文本的引用（置为空串）。 */
    public destroy(): void {
        this._text = '';
    }
}
