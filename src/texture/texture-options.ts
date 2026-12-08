import type {
    TEXTURE_FILTER_MODE,
    TEXTURE_WRAP_MODE,
} from '../constant';
import type { COLOR_SPACE } from '../color/color-space';

/** 纹理创建选项；从 TextureManager 拆出，避免 asset 契约层间接依赖 Engine。 */
export interface TextureCreateOptions {
    width: number;
    height: number;
    format: GPUTextureFormat;
    /** 颜色空间；颜色贴图 sRGB，数据贴图 linear；省略按 linear 处理。 */
    colorSpace?: COLOR_SPACE;
    minFilter: TEXTURE_FILTER_MODE;
    magFilter: TEXTURE_FILTER_MODE;
    mipFilter: TEXTURE_FILTER_MODE;
    wrapU: TEXTURE_WRAP_MODE;
    wrapV: TEXTURE_WRAP_MODE;
    generateMipmap: boolean;
    anisotropy: number;
    sampleCount: number;
    uvOffset: [number, number];
    uvScale: [number, number];
    uvRotation: number;
}

/**
 * 判断是否为 2 的幂（用于 mip / 尺寸合法化）。
 * @param n 待判定值
 * @returns 是 2 的幂返回 `true`
 * @group 纹理
 */
export function isPowerOfTwo(n: number): boolean {
    return n > 0 && (n & (n - 1)) === 0;
}

/**
 * 根据宽高计算最大 mip 层级数（`floor(log2(max(width, height))) + 1`）。
 * @param width 宽度（像素）
 * @param height 高度（像素）
 * @returns 最大 mip 层级数
 * @group 纹理
 */
export function calcMaxMipLevel(width: number, height: number): number {
    const maxDim = Math.max(width, height);
    return Math.floor(Math.log2(maxDim)) + 1;
}
