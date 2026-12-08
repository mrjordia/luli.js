import { ASSET_ERROR_PHASE } from '../asset-error';
import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { TextAsset } from '../assets/text-asset';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/** 文本加载器配置。 */
export interface TextLoaderConfig extends AbstractAssetLoaderConfig {
    /** TextDecoder 编码，默认 utf-8 */
    encoding?: string;
}

/** 纯文本 Loader。 */
export class TextLoader extends AbstractAssetLoader<ASSET_TYPE.TEXT, TextAsset> {
    public readonly type = ASSET_TYPE.TEXT;
    public readonly extensions = ['.txt', '.text'] as const;
    public readonly mimeTypes = ['text/plain'] as const;

    private static _instance: TextLoader | null = null;
    private readonly _encoding: string;

    constructor(config: TextLoaderConfig = {}) {
        super(config);
        this._encoding = config.encoding ?? 'utf-8';
    }

    public static get instance(): TextLoader {
        if (!TextLoader._instance) {
            TextLoader._instance = new TextLoader();
        }
        return TextLoader._instance;
    }

    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.TEXT>,
        context: AssetCreateContext
    ): Promise<TextAsset> {
        const bytes = await this.readBytes(descriptor, context);

        let text: string;
        try {
            text = new TextDecoder(this._encoding).decode(bytes);
        } catch (error) {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                `文本解码失败 (${this._encoding}): ${(error as Error).message}`,
                descriptor,
                error
            );
        }

        this.reportDone(context, bytes.byteLength);
        return new TextAsset(text);
    }

    protected keySuffix(): string {
        return this._encoding === 'utf-8' ? '' : `encoding=${this._encoding}`;
    }
}

