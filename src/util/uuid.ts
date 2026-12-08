import { UUID_MODE } from "../constant";

/**
 * 唯一 ID 生成器（静态工具类）。
 *
 * @remarks
 * 引擎为实体、组件、资源等生成稳定标识。提供两种模式（{@link UUID_MODE}）：
 * - `PERFORMANCE`（默认）：时间戳 + 自增序号 + 随机数的 Base62 短串，开销低、可读性好，
 *   但同一毫秒内理论上存在极小概率碰撞；
 * - `BALANCED`：基于 `crypto.getRandomValues` 的加密级随机并按终端信息加盐，碰撞概率极低，
 *   适合需要跨会话/跨端唯一性的场景。
 * 全局模式通过静态 `mode` 属性设置。
 * @group 工具
 */
class UUIDGenerator {
    private static readonly CHARSET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
    private static readonly CHARSET_LENGTH = UUIDGenerator.CHARSET.length;

    private static sequence = 0;
    private static globalSeed: string | null = null;
    private static _mode: UUID_MODE = UUID_MODE.PERFORMANCE;

    /** 设置全局 ID 生成模式（`PERFORMANCE` / `BALANCED`）。 */
    public static set mode(value: UUID_MODE) {
        this._mode = value;
    }

    /**
     * 生成一个新的唯一 ID（按当前 {@link UUID_MODE} 模式）。
     * @returns 生成的 ID 字符串
     */
    public static generate(): string {
        return this._mode === UUID_MODE.PERFORMANCE ? this.generatePerformanceUUID() : this.generateBalancedUUID();
    }

    /** 重置自增序列号（主要用于测试或会话隔离，避免序号无限增长）。 */
    public static resetSequence(): void {
        this.sequence = 0;
    }

    private static generatePerformanceUUID(): string {
        const timestamp = Date.now().toString(16).slice(-4);
        this.sequence = (this.sequence + 1) % 0xFFFF;
        const seq = this.sequence.toString(16).padStart(2, '0').slice(-2);
        const random = Math.floor(Math.random() * 0xFF).toString(16).padStart(2, '0').slice(-2);
        const combined = parseInt(timestamp + seq + random, 16);
        return this.numberToBase62(combined, 8);
    }

    private static generateBalancedUUID(): string {
        const array = new Uint8Array(16);
        if (crypto && crypto.getRandomValues) {
            crypto.getRandomValues(array);
        } else {
            for (let i = 0; i < 16; i++) {
                array[i] = Math.floor(Math.random() * 256);
            }
        }

        array[6] = (array[6] & 0x0F) | 0x40;
        array[8] = (array[8] & 0x3F) | 0x80;

        const seed = this.getGlobalSeed();
        const seedHash = this.simpleHash(seed);
        for (let i = 0; i < 16; i++) {
            array[i] ^= seedHash.charCodeAt(i % seedHash.length) % 256;
        }

        const hex = Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
        return [
            hex.slice(0, 8),
            hex.slice(8, 12),
            hex.slice(12, 16),
            hex.slice(16, 20),
            hex.slice(20, 32)
        ].join('-');
    }

    private static getGlobalSeed(): string {
        if (this.globalSeed) return this.globalSeed;

        const navigatorInfo = navigator.userAgent || '';
        const screenInfo = `${screen.width}x${screen.height}-${screen.colorDepth}`;
        const canvasInfo = typeof document !== 'undefined'
            ? `${document.documentElement.clientWidth}x${document.documentElement.clientHeight}`
            : '0x0';
        const random = Math.random().toString(36).slice(2);
        const timestamp = Date.now().toString();

        this.globalSeed = `${navigatorInfo}-${screenInfo}-${canvasInfo}-${random}-${timestamp}`;
        return this.globalSeed;
    }

    private static simpleHash(str: string): string {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
    }

    private static numberToBase62(num: number, length: number): string {
        let result = '';
        while (num > 0 && result.length < length) {
            result = this.CHARSET[num % this.CHARSET_LENGTH] + result;
            num = Math.floor(num / this.CHARSET_LENGTH);
        }
        while (result.length < length) {
            result = this.CHARSET[0] + result;
        }
        return result;
    }
}

export {
    UUIDGenerator
};