import { AbstractMaterial } from '../../../material/abstract-material';
import { MeshBasicMaterial, MeshBasicMaterialConfig } from '../../../material/mesh-basic-material';
import { MeshStandardMaterial, MeshStandardMaterialConfig } from '../../../material/mesh-standard-material';
import { AbstractTexture } from '../../../texture/abstract-texture';
import { TextureManager } from '../../../texture/texture-manager';
import type { TextureCreateOptions } from '../../../texture/texture-options';
import { Color3 } from '../../../math/color3';
import { MESH_MATERIAL_SIDE, TEXTURE_FILTER_MODE, TEXTURE_WRAP_MODE } from '../../../constant';
import { COLOR_SPACE } from '../../../color/color-space';
import { GltfContainer, GltfImageSource } from './gltf-container';
import {
    GLTF_TEXTURE_FILTER,
    GLTF_TEXTURE_WRAP,
    GltfPrimitive,
    GltfRoot,
    GltfSampler,
    GltfTextureInfo,
} from './gltf-types';

/** glTF 纹理解析函数：按 image / 选项创建或复用纹理。 */
export type GltfTextureResolver = (
    textureIndex: number,
    image: GltfImageSource | null,
    options: Partial<TextureCreateOptions>,
    cacheKey: string,
    name: string
) => Promise<AbstractTexture>;

/** glTF 材质构建选项。 */
export interface GltfMaterialBuildOptions {
    /** alphaMode=MASK 的降级方式，默认 opaque */
    alphaMaskFallback?: 'opaque' | 'blend';
    /** 是否将 KHR_materials_unlit 映射为 MeshBasicMaterial，默认 true */
    useUnlitBasicMaterial?: boolean;
}

interface MinFilterInfo {
    minFilter: TEXTURE_FILTER_MODE;
    mipFilter: TEXTURE_FILTER_MODE;
    generateMipmap: boolean;
}

/** glTF 颜色类贴图槽位；baseColor/emissive 为 sRGB，其余为线性数据。 */
export type GltfColorTextureSlot =
    | 'baseColor'
    | 'emissive'
    | 'normal'
    | 'metallicRoughness'
    | 'occlusion';

/**
 * 按纹理槽返回其应使用的颜色空间（baseColor / emissive 为 sRGB，其余为线性）。
 * @param slot 纹理槽
 * @returns 对应颜色空间
 * @group 资产
 */
export function resolveGltfTextureColorSpace(slot: GltfColorTextureSlot): COLOR_SPACE {
    return slot === 'baseColor' || slot === 'emissive'
        ? COLOR_SPACE.SRGB
        : COLOR_SPACE.LINEAR_SRGB;
}

function clamp01(value: number): number {
    return Math.max(0, Math.min(1, value));
}

function mapMagFilter(value?: GLTF_TEXTURE_FILTER): TEXTURE_FILTER_MODE {
    return value === GLTF_TEXTURE_FILTER.NEAREST
        ? TEXTURE_FILTER_MODE.NEAREST
        : TEXTURE_FILTER_MODE.LINEAR;
}

function mapMinFilter(value?: GLTF_TEXTURE_FILTER): MinFilterInfo {
    switch (value ?? GLTF_TEXTURE_FILTER.LINEAR_MIPMAP_LINEAR) {
        case GLTF_TEXTURE_FILTER.NEAREST:
            return {
                minFilter: TEXTURE_FILTER_MODE.NEAREST,
                mipFilter: TEXTURE_FILTER_MODE.NEAREST,
                generateMipmap: false,
            };
        case GLTF_TEXTURE_FILTER.LINEAR:
            return {
                minFilter: TEXTURE_FILTER_MODE.LINEAR,
                mipFilter: TEXTURE_FILTER_MODE.NEAREST,
                generateMipmap: false,
            };
        case GLTF_TEXTURE_FILTER.NEAREST_MIPMAP_NEAREST:
            return {
                minFilter: TEXTURE_FILTER_MODE.NEAREST,
                mipFilter: TEXTURE_FILTER_MODE.NEAREST,
                generateMipmap: true,
            };
        case GLTF_TEXTURE_FILTER.LINEAR_MIPMAP_NEAREST:
            return {
                minFilter: TEXTURE_FILTER_MODE.LINEAR,
                mipFilter: TEXTURE_FILTER_MODE.NEAREST,
                generateMipmap: true,
            };
        case GLTF_TEXTURE_FILTER.NEAREST_MIPMAP_LINEAR:
            return {
                minFilter: TEXTURE_FILTER_MODE.NEAREST,
                mipFilter: TEXTURE_FILTER_MODE.LINEAR,
                generateMipmap: true,
            };
        case GLTF_TEXTURE_FILTER.LINEAR_MIPMAP_LINEAR:
        default:
            return {
                minFilter: TEXTURE_FILTER_MODE.LINEAR,
                mipFilter: TEXTURE_FILTER_MODE.LINEAR,
                generateMipmap: true,
            };
    }
}

function mapWrapMode(value?: GLTF_TEXTURE_WRAP): TEXTURE_WRAP_MODE {
    switch (value ?? GLTF_TEXTURE_WRAP.REPEAT) {
        case GLTF_TEXTURE_WRAP.CLAMP_TO_EDGE:
            return TEXTURE_WRAP_MODE.CLAMP_TO_EDGE;
        case GLTF_TEXTURE_WRAP.MIRRORED_REPEAT:
            return TEXTURE_WRAP_MODE.MIRROR_REPEAT;
        case GLTF_TEXTURE_WRAP.REPEAT:
        default:
            return TEXTURE_WRAP_MODE.REPEAT;
    }
}

/** glTF sampler -> 现有 TextureCreateOptions */
export function buildTextureCreateOptions(
    sampler?: GltfSampler
): Partial<TextureCreateOptions> {
    const minFilter = mapMinFilter(sampler?.minFilter);
    return {
        minFilter: minFilter.minFilter,
        magFilter: mapMagFilter(sampler?.magFilter),
        mipFilter: minFilter.mipFilter,
        wrapU: mapWrapMode(sampler?.wrapS),
        wrapV: mapWrapMode(sampler?.wrapT),
        generateMipmap: minFilter.generateMipmap,
        uvOffset: [0, 0],
        uvScale: [1, 1],
        uvRotation: 0,
    };
}

/**
 * 默认 glTF 纹理解析器：按图片数据创建/复用纹理，图片缺失时返回白色占位纹理。
 * @param image 图片源（data URI / bufferView / 外部 URL）
 * @param options 纹理创建选项
 * @param cacheKey 缓存键
 * @param name 纹理名称
 * @returns 解析得到的纹理
 * @group 资产
 */
export async function defaultTextureResolver(
    _textureIndex: number,
    image: GltfImageSource | null,
    options: Partial<TextureCreateOptions>,
    cacheKey: string,
    name: string
): Promise<AbstractTexture> {
    if (!image) return TextureManager.instance.getWhiteTexture();

    if (image.data) {
        return TextureManager.instance.loadImageTextureFromData(
            name,
            image.data,
            image.mimeType,
            options,
            cacheKey
        );
    }

    const url = image.resolvedUri ?? image.uri;
    if (url) {
        return TextureManager.instance.loadImageTexture(name, url, options, cacheKey);
    }

    console.warn(`[GltfMaterialBuilder] 图片 ${image.index} 没有可用数据，使用白色兜底纹理`);
    return TextureManager.instance.getWhiteTexture();
}

/**
 * glTF material/texture -> 现有 MeshStandardMaterial / MeshBasicMaterial。
 * 纹理解析默认接入 TextureManager；测试或自定义资源系统可注入 resolver。
 */
export class GltfMaterialBuilder {
    private readonly _container: GltfContainer;
    private readonly _json: GltfRoot;
    private readonly _options: GltfMaterialBuildOptions;
    private readonly _resolveTexture: GltfTextureResolver;
    private readonly _textureCache = new Map<string, Promise<AbstractTexture | null>>();
    private readonly _materialCache = new Map<number, Promise<AbstractMaterial>>();

    constructor(
        container: GltfContainer,
        options: GltfMaterialBuildOptions = {},
        textureResolver: GltfTextureResolver = defaultTextureResolver
    ) {
        this._container = container;
        this._json = container.json;
        this._options = options;
        this._resolveTexture = textureResolver;
    }

    public get json(): GltfRoot {
        return this._json;
    }

    /** 构建指定 material；不传索引时构建 glTF 默认材质 */
    public build(materialIndex?: number): Promise<AbstractMaterial> {
        let index = materialIndex;
        const materials = this._json.materials ?? [];
        if (index !== undefined && !materials[index]) {
            this._warn(`materials[${index}] 不存在，使用默认材质`);
            index = undefined;
        }

        const key = index ?? -1;
        const cached = this._materialCache.get(key);
        if (cached) return cached;

        const promise = this._buildMaterial(index);
        this._materialCache.set(key, promise);
        promise.catch(() => this._materialCache.delete(key));
        return promise;
    }

    /** 构建 primitive 引用的材质；未指定时使用默认材质 */
    public buildForPrimitive(primitive: GltfPrimitive): Promise<AbstractMaterial> {
        return this.build(primitive.material);
    }

    /** 构建全部 glTF material */
    public async buildAll(): Promise<AbstractMaterial[]> {
        const materials = this._json.materials ?? [];
        const results: AbstractMaterial[] = [];

        for (let i = 0; i < materials.length; i++) {
            try {
                results.push(await this.build(i));
            } catch (error) {
                this._warn(`构建 materials[${i}] 失败，使用默认材质: ${(error as Error).message}`);
                results.push(await this.build(undefined));
            }
        }
        return results;
    }


    private async _buildMaterial(materialIndex?: number): Promise<AbstractMaterial> {
        const definition = materialIndex !== undefined
            ? this._json.materials?.[materialIndex]
            : undefined;
        const label = materialIndex !== undefined
            ? `materials[${materialIndex}]`
            : 'default material';
        const pbr = definition?.pbrMetallicRoughness;

        const baseColorFactor = pbr?.baseColorFactor ?? [1, 1, 1, 1];
        const baseColor = new Color3(
            clamp01(baseColorFactor[0] ?? 1),
            clamp01(baseColorFactor[1] ?? 1),
            clamp01(baseColorFactor[2] ?? 1)
        );
        const baseAlpha = clamp01(baseColorFactor[3] ?? 1);
        const alphaMode = definition?.alphaMode ?? 'OPAQUE';
        let opacity = baseAlpha;
        let transparent = alphaMode === 'BLEND';

        if (alphaMode === 'OPAQUE') {
            opacity = 1;
            transparent = false;
        } else if (alphaMode === 'MASK') {
            const fallback = this._options.alphaMaskFallback ?? 'opaque';
            if (fallback === 'blend') {
                transparent = true;
                opacity = baseAlpha;
            } else {
                transparent = false;
                opacity = 1;
            }
            this._warn(
                `${label} 使用 alphaMode=MASK，现有材质无 alphaTest，按 ${fallback} 处理`
            );
        }

        const albedoTexture = await this._loadTextureInfo(
            pbr?.baseColorTexture,
            `${label}.baseColorTexture`,
            'baseColor'
        );
        const normalTexture = await this._loadTextureInfo(
            definition?.normalTexture,
            `${label}.normalTexture`,
            'normal'
        );
        const metallicRoughnessTexture = await this._loadTextureInfo(
            pbr?.metallicRoughnessTexture,
            `${label}.metallicRoughnessTexture`,
            'metallicRoughness'
        );
        const aoTexture = await this._loadTextureInfo(
            definition?.occlusionTexture,
            `${label}.occlusionTexture`,
            'occlusion'
        );

        if (definition?.normalTexture?.scale !== undefined
            && definition.normalTexture.scale !== 1) {
            this._warn(`${label} normalTexture.scale 暂不支持，将忽略`);
        }
        if (definition?.occlusionTexture?.strength !== undefined
            && definition.occlusionTexture.strength !== 1) {
            this._warn(`${label} occlusionTexture.strength 暂不支持，将忽略`);
        }
        if ((definition?.emissiveFactor?.some(value => value !== 0) ?? false)
            || definition?.emissiveTexture) {
            this._warn(`${label} emissive 材质通路暂不支持，将忽略`);
        }

        const extensionNames = Object.keys(definition?.extensions ?? {});
        for (const extensionName of extensionNames) {
            if (extensionName !== 'KHR_materials_unlit') {
                this._warn(`${label} 使用暂不支持的材质扩展 ${extensionName}，将忽略`);
            }
        }

        const side = definition?.doubleSided
            ? MESH_MATERIAL_SIDE.DOUBLE
            : MESH_MATERIAL_SIDE.FRONT;
        const name = definition?.name
            ?? (materialIndex !== undefined ? `material_${materialIndex}` : 'gltf_default');
        const unlit = !!definition?.extensions?.['KHR_materials_unlit'];

        if (unlit) {
            this._warn(`${label} 使用 KHR_materials_unlit，映射为 MeshBasicMaterial`);
            if (this._options.useUnlitBasicMaterial !== false) {
                const config: Partial<MeshBasicMaterialConfig> = {
                    name,
                    albedoColor: baseColor,
                    // glTF baseColorFactor 按规范是线性值
                    albedoColorSpace: COLOR_SPACE.LINEAR_SRGB,
                    opacity,
                    transparent,
                    side,
                };
                if (albedoTexture) config.albedoTexture = albedoTexture;
                return new MeshBasicMaterial(config);
            }
        }

        const config: Partial<MeshStandardMaterialConfig> = {
            name,
            albedoColor: baseColor,
            // glTF baseColorFactor 按规范是线性值
            albedoColorSpace: COLOR_SPACE.LINEAR_SRGB,
            opacity,
            transparent,
            side,
            albedoTexture,
            normalTexture,
            metallicRoughnessTexture,
            aoTexture,
            metallic: clamp01(pbr?.metallicFactor ?? 1),
            roughness: clamp01(pbr?.roughnessFactor ?? 1),
            reflectionTexture: null,
            reflectionIntensity: 1,
        };
        return new MeshStandardMaterial(config);
    }


    private _loadTextureInfo(
        info: GltfTextureInfo | undefined,
        label: string,
        slot: GltfColorTextureSlot
    ): Promise<AbstractTexture | null> {
        if (!info) return Promise.resolve(null);

        if ((info.texCoord ?? 0) !== 0) {
            this._warn(
                `${label} 使用 TEXCOORD_${info.texCoord}，现有材质仅支持 TEXCOORD_0`
            );
        }
        if (info.extensions?.['KHR_texture_transform']) {
            this._warn(`${label} 使用 KHR_texture_transform，暂不支持`);
        }

        const textureIndex = info.index;
        const colorSpace = resolveGltfTextureColorSpace(slot);
        const texture = this._json.textures?.[textureIndex];
        if (!texture) {
            this._warn(`${label} 引用了不存在的 textures[${textureIndex}]`);
            return Promise.resolve(null);
        }

        // 同一 image 在不同语义槽位（baseColor vs normal）需要不同 colorSpace 的纹理实例
        const cacheSlotKey = `${textureIndex}|${colorSpace}`;
        const cached = this._textureCache.get(cacheSlotKey);
        if (cached) return cached;

        if (texture.source === undefined) {
            this._warn(`textures[${textureIndex}] 缺少 source，跳过纹理`);
            return Promise.resolve(null);
        }

        const image = this._container.images[texture.source] ?? null;
        if (!image) {
            this._warn(
                `textures[${textureIndex}] 引用了不存在的 images[${texture.source}]`
            );
            return Promise.resolve(null);
        }

        const sampler = texture.sampler !== undefined
            ? this._json.samplers?.[texture.sampler]
            : undefined;
        if (texture.sampler !== undefined && !sampler) {
            this._warn(
                `textures[${textureIndex}] 引用了不存在的 samplers[${texture.sampler}]，` +
                '使用默认 sampler'
            );
        }
        const textureOptions = {
            ...buildTextureCreateOptions(sampler),
            colorSpace,
        };
        const cacheKey = this._textureCacheKey(image, textureOptions);
        const name = texture.name
            ?? image.name
            ?? `texture_${textureIndex}`;

        const promise = this._resolveTexture(
            textureIndex,
            image,
            textureOptions,
            cacheKey,
            name
        ).catch(error => {
            this._warn(`加载 textures[${textureIndex}] 失败: ${(error as Error).message}`);
            return null;
        });

        this._textureCache.set(cacheSlotKey, promise);
        return promise;
    }

    private _textureCacheKey(
        image: GltfImageSource,
        options: Partial<TextureCreateOptions>
    ): string {
        const samplerKey = [
            options.minFilter ?? '',
            options.magFilter ?? '',
            options.mipFilter ?? '',
            options.wrapU ?? '',
            options.wrapV ?? '',
            options.colorSpace ?? '',
            options.generateMipmap ? 1 : 0,
        ].join('|');
        const sourceKey = image.data
            ? `embedded:${this._container.sourceUri}#${image.index}`
            : `uri:${image.resolvedUri ?? image.uri ?? image.index}`;
        return `gltf-texture:${sourceKey}#${samplerKey}`;
    }

    private _warn(message: string): void {
        console.warn(`[GltfMaterialBuilder] ${message}`);
    }
}

