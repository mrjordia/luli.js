import type { HdrTexture } from '../../texture/hdr-texture';
import type { Asset } from '../asset-types';

/**
 * HDR 环境贴图资产（ADR-0003 Phase 1）。
 *
 * 与 `ImageAsset` 一致：资产对象就是纹理本身（`HdrTexture` 已实现 `Asset`），
 * 不额外包一层，避免材质层再解引用。
 */
export type HdrAsset = HdrTexture & Asset;
