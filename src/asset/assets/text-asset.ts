import { ASSET_TYPE } from '../asset-types';
import { AbstractValueAsset } from './abstract-value-asset';

/** 文本资产。 */
export class TextAsset extends AbstractValueAsset {
    public readonly assetType = ASSET_TYPE.TEXT;
    private _text: string;

    constructor(text: string) {
        super();
        this._text = text;
    }

    public get text(): string { return this._text; }

    public toString(): string { return this._text; }

    public destroy(): void {
        this._text = '';
    }
}
