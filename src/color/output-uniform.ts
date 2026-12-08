import {
    DEFAULT_COLOR_MANAGEMENT,
    ResolvedColorManagementConfig,
} from './color-management';
import { toToneMappingId } from './tone-mapping';

/** OutputUniform 浮点数：exposureScale / toneMapping / flags / pad */
export const OUTPUT_UNIFORM_FLOATS = 4;
/** 输出变换 UBO 的字节数。 */
export const OUTPUT_UNIFORM_BYTES = OUTPUT_UNIFORM_FLOATS * 4;

/**
 * 打包输出变换 uniform（16B）。
 *
 * - [0] exposureScale = exp2(exposureEV)
 * - [1] toneMapping ID（TONE_MAPPING_ID）
 * - [2] flags（bit0 = dither）
 * - [3] pad
 */
export function packOutputUniform(
    config: ResolvedColorManagementConfig = DEFAULT_COLOR_MANAGEMENT,
    out?: Float32Array,
    extraFlags = 0
): Float32Array {
    const data = out ?? new Float32Array(OUTPUT_UNIFORM_FLOATS);
    data.fill(0);
    data[0] = Math.pow(2, config.exposure);
    data[1] = toToneMappingId(config.toneMapping);
    data[2] = (config.dither ? 1 : 0) | (extraFlags >>> 0);
    data[3] = 0;
    return data;
}
