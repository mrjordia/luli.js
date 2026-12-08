import { linearToSrgb } from '../color/color-space';
import type { Environment } from './environment';

/**
 * 由环境的平均色推出一个**雾色**（hex，按 sRGB 输入约定）。
 *
 * 用途：`scene.config.background = { type: 'environment' }` 时，让远景与天空衔接，
 * 避免「天空是亮蓝、雾是灰色」的断层。
 *
 * `Environment.averageColor` 是线性值，这里转回 sRGB 再打包成 hex
 * （`packFog` 会再按 `colorSpace` 转回线性，所以往返是自洽的）。
 * @param environment 环境实例
 * @returns `0xRRGGBB` 形式的雾色（sRGB 输入约定）
 * @group 环境
 */
export function environmentFogColor(environment: Environment): number {
    const [lr, lg, lb] = environment.averageColor;
    const toByte = (c: number): number => Math.round(Math.max(0, Math.min(1, linearToSrgb(c))) * 255);
    return (toByte(lr) << 16) | (toByte(lg) << 8) | toByte(lb);
}
