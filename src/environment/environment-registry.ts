import { HdrTexture } from '../texture/hdr-texture';
import { computeBrdfLut } from './brdf-lut';
import {
    buildEnvironmentFromEquirect,
    Environment,
    type EnvironmentBuildOptions,
    type EquirectSource,
} from './environment';

const DEFAULT_LUT_SIZE = 64;
const DEFAULT_LUT_SAMPLES = 128;

/** 环境注册表统计（缓存条目 / 命中 / 显存估算等）。 */
export interface EnvironmentRegistryStats {
    /** 缓存中的环境数量 */
    environments: number;
    /** 预过滤 cube 的估算显存（字节） */
    specularBytes: number;
    /** BRDF LUT 是否已生成 */
    hasBrdfLut: boolean;
    /** LUT 边长 */
    brdfLutSize: number;
}

/**
 *
 * 职责：
 * - 按 `key` 缓存 `Environment`（多个材质/场景共享同一份预过滤结果）；
 * - 持有**全局单例** BRDF LUT（所有环境共用）；
 * - 设备丢失时统一释放 / 重建。
 *
 * 注意：构建是同步 CPU 计算（~100ms 量级），应在加载阶段调用，不要放在每帧。
 */
export class EnvironmentRegistry {
    private static _instance: EnvironmentRegistry | null = null;

    public static get instance(): EnvironmentRegistry {
        if (!EnvironmentRegistry._instance) {
            EnvironmentRegistry._instance = new EnvironmentRegistry();
        }
        return EnvironmentRegistry._instance;
    }

    private readonly _cache = new Map<string, Environment>();
    private _lut: HdrTexture | null = null;
    private _lutSize = 0;

    /** 全局 BRDF LUT（首次调用时生成）。 */
    public getBrdfLut(size = DEFAULT_LUT_SIZE, samples = DEFAULT_LUT_SAMPLES): HdrTexture {
        if (this._lut && !this._lut.destroyed) return this._lut;

        const data = computeBrdfLut(size, samples);
        const lut = new HdrTexture('brdf-lut', 'global:brdf-lut', data, size, size);
        lut.retain();
        this._lut = lut;
        this._lutSize = size;
        return lut;
    }

    /**
     * 由已加载的 `HdrTexture`（`.hdr`）构建环境。
     *
     * 要求 `HdrTexture` 保留了 CPU 侧数据（`keepSource !== false`）。
     */
    public buildFromHdr(
        hdr: HdrTexture,
        options: EnvironmentBuildOptions = {},
        key?: string
    ): Environment {
        const data = hdr.sourceData;
        if (!data) {
            throw new Error(
                '[EnvironmentRegistry] HdrTexture 未保留源数据（keepSource: false），无法预过滤'
            );
        }

        const envKey = key ?? `hdr:${hdr.assetKey || hdr.name}:${options.faceSize ?? 'auto'}`;
        const cached = this._cache.get(envKey);
        if (cached) return cached;

        const [width, height] = hdr.getSize();
        const source: EquirectSource = { type: 'equirect', width, height, data };
        const env = buildEnvironmentFromEquirect(source, options, envKey);
        this._cache.set(envKey, env);
        return env;
    }

    /** 直接由 equirect 数据构建（程序化环境 / 已解码数据）。 */
    public buildFromEquirect(
        source: EquirectSource,
        options: EnvironmentBuildOptions = {},
        key?: string
    ): Environment {
        const envKey = key ?? `equirect:${source.width}x${source.height}:${options.faceSize ?? 'auto'}`;
        const cached = this._cache.get(envKey);
        if (cached) return cached;

        const env = buildEnvironmentFromEquirect(source, options, envKey);
        this._cache.set(envKey, env);
        return env;
    }

    public get(key: string): Environment | null {
        return this._cache.get(key) ?? null;
    }

    /** 释放某个环境的 GPU 资源并移出缓存。 */
    public release(key: string): void {
        const env = this._cache.get(key);
        if (!env) return;
        env.release();
        this._cache.delete(key);
    }

    /**
     * 设备丢失后调用：销毁 LUT 与所有环境的 GPU 资源，并用保留的源数据重建。
     *
     * 若环境未保留源数据（`keepSource: false`），只能移除缓存，调用方需重新加载。
     */
    public releaseGpuResources(): void {
        if (this._lut && !this._lut.destroyed) {
            this._lut.destroy();
        }
        this._lut = null;
        this._lutSize = 0;

        for (const [key, env] of Array.from(this._cache.entries())) {
            if (env.source) {
                env.rebuild();
            } else {
                console.warn(`[EnvironmentRegistry] ${key} 未保留源数据，已从缓存移除`);
                this._cache.delete(key);
            }
        }
    }

    /** 销毁全部（含缓存与 LUT）。 */
    public destroy(): void {
        for (const env of this._cache.values()) {
            env.release();
        }
        this._cache.clear();
        if (this._lut && !this._lut.destroyed) this._lut.destroy();
        this._lut = null;
        this._lutSize = 0;
    }

    public stats(): EnvironmentRegistryStats {
        let specularBytes = 0;
        for (const env of this._cache.values()) {
            specularBytes += env.estimateBytes();
        }
        return {
            environments: this._cache.size,
            specularBytes,
            hasBrdfLut: !!this._lut && !this._lut.destroyed,
            brdfLutSize: this._lutSize,
        };
    }
}
