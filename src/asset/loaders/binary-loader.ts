import { ASSET_TYPE } from '../asset-types';
import type { AssetDescriptor } from '../asset-types';
import type { AssetCreateContext } from '../asset-loader';
import { BinaryAsset } from '../assets/binary-asset';
import { AbstractAssetLoader, AbstractAssetLoaderConfig } from './abstract-asset-loader';

/**
 * 二进制加载器：读取原始字节并返回 {@link BinaryAsset}（而非裸 `ArrayBuffer`）。
 *
 * @remarks
 * 支持 `.bin` 扩展名 / `application/octet-stream`；通常通过 `BinaryLoader.instance` 使用。
 * @group 资产
 */
export class BinaryLoader extends AbstractAssetLoader<ASSET_TYPE.BINARY, BinaryAsset> {
    /** 资产类型（`BINARY`）。 */
    public readonly type = ASSET_TYPE.BINARY;
    /** 支持的扩展名（`.bin`）。 */
    public readonly extensions = ['.bin'] as const;
    /** 支持的 MIME 类型（`application/octet-stream`）。 */
    public readonly mimeTypes = ['application/octet-stream'] as const;

    private static _instance: BinaryLoader | null = null;

    /**
     * @param config 加载器配置（fetch / 超时等）
     */
    constructor(config: AbstractAssetLoaderConfig = {}) {
        super(config);
    }

    /** 单例（懒创建）。 */
    public static get instance(): BinaryLoader {
        if (!BinaryLoader._instance) {
            BinaryLoader._instance = new BinaryLoader();
        }
        return BinaryLoader._instance;
    }

    /**
     * 读取二进制内容并包装为 {@link BinaryAsset}。
     * @param descriptor 资产描述（URL 等）
     * @param context 创建上下文（fetch / 取消信号 / 进度上报）
     * @returns 解析后的二进制资产
     */
    public async create(
        descriptor: AssetDescriptor<ASSET_TYPE.BINARY>,
        context: AssetCreateContext
    ): Promise<BinaryAsset> {
        const bytes = await this.readBytes(descriptor, context);
        this.reportDone(context, bytes.byteLength);
        return new BinaryAsset(bytes);
    }
}
