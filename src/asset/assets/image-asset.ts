import type { ImageTexture } from '../../texture/image-texture';
import type { Asset } from '../asset-types';

/**
 * 图片资产。
 * 设计决策：资产对象即 ImageTexture 本身，避免材质层再包一层。
 * Phase 3 会让 ImageTexture 实现 Asset 接口（assetKey / assetType / retain / release）。
 */
export type ImageAsset = ImageTexture & Asset;
