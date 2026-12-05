/**
 * glTF 2.0 JSON 类型定义。
 * 仅描述解析所需字段，未列出的扩展统一放在 extensions 中。
 */

export type GltfExtensions = Record<string, unknown>;
export type GltfExtras = unknown;

/** glTF accessor.componentType */
export enum GLTF_COMPONENT_TYPE {
    BYTE = 5120,
    UNSIGNED_BYTE = 5121,
    SHORT = 5122,
    UNSIGNED_SHORT = 5123,
    UNSIGNED_INT = 5125,
    FLOAT = 5126,
}

/** glTF accessor.type */
export enum GLTF_ACCESSOR_TYPE {
    SCALAR = 'SCALAR',
    VEC2 = 'VEC2',
    VEC3 = 'VEC3',
    VEC4 = 'VEC4',
    MAT2 = 'MAT2',
    MAT3 = 'MAT3',
    MAT4 = 'MAT4',
}

/** glTF primitive.mode */
export enum GLTF_PRIMITIVE_MODE {
    POINTS = 0,
    LINES = 1,
    LINE_LOOP = 2,
    LINE_STRIP = 3,
    TRIANGLES = 4,
    TRIANGLE_STRIP = 5,
    TRIANGLE_FAN = 6,
}

/** glTF animation sampler.interpolation */
export enum GLTF_INTERPOLATION {
    LINEAR = 'LINEAR',
    STEP = 'STEP',
    CUBICSPLINE = 'CUBICSPLINE',
}

/** glTF sampler 过滤模式 */
export enum GLTF_TEXTURE_FILTER {
    NEAREST = 9728,
    LINEAR = 9729,
    NEAREST_MIPMAP_NEAREST = 9984,
    LINEAR_MIPMAP_NEAREST = 9985,
    NEAREST_MIPMAP_LINEAR = 9986,
    LINEAR_MIPMAP_LINEAR = 9987,
}

/** glTF sampler 环绕模式 */
export enum GLTF_TEXTURE_WRAP {
    CLAMP_TO_EDGE = 33071,
    MIRRORED_REPEAT = 33648,
    REPEAT = 10497,
}

/** glTF bufferView.target */
export enum GLTF_BUFFER_VIEW_TARGET {
    ARRAY_BUFFER = 34962,
    ELEMENT_ARRAY_BUFFER = 34963,
}

export interface GltfProperty {
    extensions?: GltfExtensions;
    extras?: GltfExtras;
}

export interface GltfAsset extends GltfProperty {
    version: string;
    generator?: string;
    copyright?: string;
    minVersion?: string;
}

export interface GltfRoot extends GltfProperty {
    asset: GltfAsset;
    scene?: number;
    scenes?: GltfScene[];
    nodes?: GltfNode[];
    meshes?: GltfMesh[];
    skins?: GltfSkin[];
    animations?: GltfAnimation[];
    accessors?: GltfAccessor[];
    bufferViews?: GltfBufferView[];
    buffers?: GltfBuffer[];
    materials?: GltfMaterial[];
    textures?: GltfTexture[];
    images?: GltfImage[];
    samplers?: GltfSampler[];
    cameras?: GltfCamera[];
    extensionsUsed?: string[];
    extensionsRequired?: string[];
}

export interface GltfScene extends GltfProperty {
    name?: string;
    nodes?: number[];
}

export interface GltfNode extends GltfProperty {
    name?: string;
    camera?: number;
    children?: number[];
    skin?: number;
    mesh?: number;
    matrix?: number[];
    rotation?: number[];
    scale?: number[];
    translation?: number[];
    weights?: number[];
}

export interface GltfBuffer extends GltfProperty {
    name?: string;
    uri?: string;
    byteLength: number;
}

export interface GltfBufferView extends GltfProperty {
    name?: string;
    buffer: number;
    byteOffset?: number;
    byteLength: number;
    byteStride?: number;
    target?: GLTF_BUFFER_VIEW_TARGET;
}

export interface GltfAccessorSparseIndices extends GltfProperty {
    bufferView: number;
    byteOffset?: number;
    componentType: GLTF_COMPONENT_TYPE;
}

export interface GltfAccessorSparseValues extends GltfProperty {
    bufferView: number;
    byteOffset?: number;
}

export interface GltfAccessorSparse extends GltfProperty {
    count: number;
    indices: GltfAccessorSparseIndices;
    values: GltfAccessorSparseValues;
}

export interface GltfAccessor extends GltfProperty {
    name?: string;
    bufferView?: number;
    byteOffset?: number;
    componentType: GLTF_COMPONENT_TYPE;
    normalized?: boolean;
    count: number;
    type: GLTF_ACCESSOR_TYPE;
    max?: number[];
    min?: number[];
    sparse?: GltfAccessorSparse;
}

export interface GltfPrimitive extends GltfProperty {
    /** 属性名 -> accessor 索引，例如 POSITION / NORMAL / TEXCOORD_0 / JOINTS_0 / WEIGHTS_0 */
    attributes: Record<string, number>;
    indices?: number;
    material?: number;
    mode?: GLTF_PRIMITIVE_MODE;
    targets?: Array<Record<string, number>>;
}

export interface GltfMesh extends GltfProperty {
    name?: string;
    primitives: GltfPrimitive[];
    weights?: number[];
}

export interface GltfSkin extends GltfProperty {
    name?: string;
    inverseBindMatrices?: number;
    skeleton?: number;
    joints: number[];
}

export type GltfAnimationPath = 'translation' | 'rotation' | 'scale' | 'weights';

export interface GltfAnimationChannelTarget extends GltfProperty {
    node?: number;
    path: GltfAnimationPath;
}

export interface GltfAnimationChannel extends GltfProperty {
    sampler: number;
    target: GltfAnimationChannelTarget;
}

export interface GltfAnimationSampler extends GltfProperty {
    input: number;
    output: number;
    interpolation?: GLTF_INTERPOLATION;
}

export interface GltfAnimation extends GltfProperty {
    name?: string;
    channels: GltfAnimationChannel[];
    samplers: GltfAnimationSampler[];
}

export interface GltfTextureInfo extends GltfProperty {
    index: number;
    texCoord?: number;
}

export interface GltfNormalTextureInfo extends GltfTextureInfo {
    scale?: number;
}

export interface GltfOcclusionTextureInfo extends GltfTextureInfo {
    strength?: number;
}

export interface GltfPbrMetallicRoughness extends GltfProperty {
    baseColorFactor?: number[];
    baseColorTexture?: GltfTextureInfo;
    metallicFactor?: number;
    roughnessFactor?: number;
    metallicRoughnessTexture?: GltfTextureInfo;
}

export interface GltfMaterial extends GltfProperty {
    name?: string;
    pbrMetallicRoughness?: GltfPbrMetallicRoughness;
    normalTexture?: GltfNormalTextureInfo;
    occlusionTexture?: GltfOcclusionTextureInfo;
    emissiveTexture?: GltfTextureInfo;
    emissiveFactor?: number[];
    alphaMode?: 'OPAQUE' | 'MASK' | 'BLEND';
    alphaCutoff?: number;
    doubleSided?: boolean;
}

export interface GltfTexture extends GltfProperty {
    name?: string;
    sampler?: number;
    source?: number;
}

export interface GltfImage extends GltfProperty {
    name?: string;
    uri?: string;
    mimeType?: string;
    bufferView?: number;
}

export interface GltfSampler extends GltfProperty {
    name?: string;
    magFilter?: GLTF_TEXTURE_FILTER;
    minFilter?: GLTF_TEXTURE_FILTER;
    wrapS?: GLTF_TEXTURE_WRAP;
    wrapT?: GLTF_TEXTURE_WRAP;
}

export interface GltfCameraPerspective extends GltfProperty {
    aspectRatio?: number;
    yfov: number;
    zfar?: number;
    znear: number;
}

export interface GltfCameraOrthographic extends GltfProperty {
    xmag: number;
    ymag: number;
    zfar: number;
    znear: number;
}

export interface GltfCamera extends GltfProperty {
    name?: string;
    type: 'perspective' | 'orthographic';
    perspective?: GltfCameraPerspective;
    orthographic?: GltfCameraOrthographic;
}

