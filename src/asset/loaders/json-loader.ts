import { ASSET_ERROR_PHASE } from '../asset-error';
import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor, JsonAssetOptions } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { JsonAsset } from '../assets/json-asset';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/** JSON 加载器配置。 */
export interface JsonLoaderConfig extends AbstractAssetLoaderConfig {
    /** TextDecoder 编码，默认 utf-8 */
    encoding?: string;
    /** JSON.parse reviver，与 JsonAssetOptions.reviver 一致 */
    reviver?: JsonAssetOptions['reviver'];
}

/** JSON Loader；返回 JsonAsset，而不是裸对象。 */
export class JsonLoader extends AbstractAssetLoader<ASSET_TYPE.JSON, JsonAsset<unknown>> {
    public readonly type = ASSET_TYPE.JSON;
    public readonly extensions = ['.json'] as const;
    public readonly mimeTypes = ['application/json'] as const;

    private static _instance: JsonLoader | null = null;
    private readonly _encoding: string;
    private readonly _reviver?: JsonAssetOptions['reviver'];

    constructor(config: JsonLoaderConfig = {}) {
        super(config);
        this._encoding = config.encoding ?? 'utf-8';
        this._reviver = config.reviver;
    }

    public static get instance(): JsonLoader {
        if (!JsonLoader._instance) {
            JsonLoader._instance = new JsonLoader();
        }
        return JsonLoader._instance;
    }

    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.JSON>,
        context: AssetCreateContext
    ): Promise<JsonAsset<unknown>> {
        const bytes = await this.readBytes(descriptor, context);

        let text: string;
        try {
            text = new TextDecoder(this._encoding).decode(bytes);
        } catch (error) {
            throw this.createError(
                ASSET_ERROR_PHASE.DECODE,
                `JSON 解码失败 (${this._encoding}): ${(error as Error).message}`,
                descriptor,
                error
            );
        }

        let data: unknown;
        try {
            data = this._reviver
                ? JSON.parse(text, this._reviver)
                : JSON.parse(text);
        } catch (error) {
            throw this.createError(
                ASSET_ERROR_PHASE.PARSE,
                `JSON 解析失败: ${(error as Error).message}`,
                descriptor,
                error
            );
        }

        this.reportDone(context, bytes.byteLength);
        return new JsonAsset(data);
    }

    protected keySuffix(): string {
        const encoding = this._encoding === 'utf-8' ? '' : `encoding=${this._encoding}`;
        const reviver = this._reviver ? 'reviver=custom' : '';
        return [encoding, reviver].filter(Boolean).join('|');
    }
}
