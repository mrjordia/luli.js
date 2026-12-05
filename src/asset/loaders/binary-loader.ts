import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { BinaryAsset } from '../assets/binary-asset';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/** 二进制 Loader；返回 BinaryAsset，而不是裸 ArrayBuffer。 */
export class BinaryLoader extends AbstractAssetLoader<ASSET_TYPE.BINARY, BinaryAsset> {
    public readonly type = ASSET_TYPE.BINARY;
    public readonly extensions = ['.bin'] as const;
    public readonly mimeTypes = ['application/octet-stream'] as const;

    private static _instance: BinaryLoader | null = null;

    constructor(config: AbstractAssetLoaderConfig = {}) {
        super(config);
    }

    public static get instance(): BinaryLoader {
        if (!BinaryLoader._instance) {
            BinaryLoader._instance = new BinaryLoader();
        }
        return BinaryLoader._instance;
    }

    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.BINARY>,
        context: AssetCreateContext
    ): Promise<BinaryAsset> {
        const bytes = await this.readBytes(descriptor, context);
        this.reportDone(context, bytes.byteLength);
        return new BinaryAsset(bytes);
    }
}
