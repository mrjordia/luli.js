import type { Entity } from '../../core/entity';
import type { Scene } from '../../core/scene';
import type { GltfAssetResource } from '../formats/gltf/gltf-asset';
import type { Asset } from '../asset-types';

/**
 * 模型资产。
 * 设计决策：复用 GltfAssetResource 作为资产对象，保持 GltfLoader 现有返回值兼容。
 * Phase 4 会让 GltfAssetResource 实现 Asset 接口。
 */
export type ModelAsset = GltfAssetResource & Asset;

export interface ModelInstanceOptions {
    /** 传入后 instantiate 自动把根实体加入场景 */
    scene?: Scene;
    sceneIndex?: number;
    castShadow?: boolean;
    receiveShadow?: boolean;
    rootName?: string;
}

/**
 * 模型实例。
 * instantiate 内部 retain 资产；destroy 从场景移除、销毁实体并 release。
 */
export interface ModelInstance {
    readonly root: Entity;
    readonly asset: ModelAsset;
    destroy(): void;
}
