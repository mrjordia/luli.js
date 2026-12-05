import { ASSET_TYPE } from '../asset-types';
import type { AudioAsset } from './audio-asset';
import type { BinaryAsset } from './binary-asset';
import type { HdrAsset } from './hdr-asset';
import type { ImageAsset } from './image-asset';
import type { JsonAsset } from './json-asset';
import type { ModelAsset } from './model-asset';
import type { TextAsset } from './text-asset';
import type { VideoAsset } from './video-asset';

export * from './abstract-value-asset';
export * from './binary-asset';
export * from './json-asset';
export * from './text-asset';
export * from './image-asset';
export * from './hdr-asset';
export * from './model-asset';
export * from './video-asset';
export * from './audio-asset';

/** ASSET_TYPE → 资产对象类型，供 AssetSystem / AssetLoader 做类型推断。 */
export interface AssetValueMap {
    [ASSET_TYPE.MODEL]: ModelAsset;
    [ASSET_TYPE.IMAGE]: ImageAsset;
    [ASSET_TYPE.HDR]: HdrAsset;
    [ASSET_TYPE.VIDEO]: VideoAsset;
    [ASSET_TYPE.AUDIO]: AudioAsset;
    [ASSET_TYPE.JSON]: JsonAsset<unknown>;
    [ASSET_TYPE.TEXT]: TextAsset;
    [ASSET_TYPE.BINARY]: BinaryAsset;
}

