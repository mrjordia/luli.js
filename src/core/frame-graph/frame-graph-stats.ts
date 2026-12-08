import { RGAliasPlan } from './frame-graph-memory';
import { RGCompileResult, RGPassPlan, RGResourceInfo } from './frame-graph-types';

/**
 * 纯数据汇总：把「编译结果 + 别名规划 + 每 Pass 的 GPU/CPU 时间」整理成快照，
 * 供 `engine.frameGraphStats` 与调试面板消费。不依赖 WebGPU。
 */

/**
 * 单个 Pass 的统计。
 * @group 帧图
 */
export interface FrameGraphPassStats {
    /** Pass 名称。 */
    name: string;
    /** GPU 毫秒；无 `timestamp-query` 时为 `null`。 */
    gpuMs: number | null;
    /** CPU 录制毫秒（总是可用）。 */
    cpuMs: number;
    /** 读写带宽估算（字节/帧）。 */
    bandwidthBytes: number;
    /** 读资源名。 */
    reads: string[];
    /** 写资源名。 */
    writes: string[];
}

/**
 * 帧图统计快照。
 * @group 帧图
 */
export interface FrameGraphStatsSnapshot {
    /** 采集时的帧号（由调用方提供）。 */
    frameId: number;
    /** 本次是否拿到了 GPU 计时。 */
    gpuTiming: boolean;
    /** 各 Pass 的统计（按执行顺序）。 */
    passes: FrameGraphPassStats[];
    executedPasses: number;
    skippedPasses: number;
    /** 瞬态资源逻辑字节（不做别名时的占用）。 */
    transientBytes: number;
    /** 瞬态资源物理字节（别名后实际占用）。 */
    physicalBytes: number;
    /** 别名节省字节。 */
    savedBytes: number;
    /** 编译器给出的形状无关峰值下界。 */
    peakTransientBytes: number;
    /** 所有 Pass 的 GPU 毫秒合计（无计时时为 0）。 */
    totalGpuMs: number;
    /** 本帧占用的 uniform 槽位数（Phase C6）。 */
    uniformSlots: number;
    /** 本帧 uniform 上传字节数（含对齐填充）。 */
    uniformBytes: number;
    /** 累计 uniform 槽位耗尽次数（溢出兜底）。 */
    uniformOverflowFallbacks: number;
}

/**
 * 构建空快照（所有计数为 0）。
 * @param frameId 帧号，默认 0
 * @returns 空的统计快照
 * @group 帧图
 */
export function emptyFrameGraphStats(frameId = 0): FrameGraphStatsSnapshot {
    return {
        frameId,
        gpuTiming: false,
        passes: [],
        executedPasses: 0,
        skippedPasses: 0,
        transientBytes: 0,
        physicalBytes: 0,
        savedBytes: 0,
        peakTransientBytes: 0,
        totalGpuMs: 0,
        uniformSlots: 0,
        uniformBytes: 0,
        uniformOverflowFallbacks: 0,
    };
}

/**
 * 估算单 Pass 的带宽（字节/帧）。
 *
 * @remarks
 * 口径：**读 + 写** 各自按资源全尺寸计一次（不含混合 / 压缩，也不扣除缓存命中），
 * 用途是横向比较各 Pass 的相对开销，而不是精确带宽测量。
 * @param pass 目标 Pass（取其 reads / writes）
 * @param resources 资源信息表（按名索引）
 * @returns 估算带宽（字节/帧）
 * @group 帧图
 */
export function estimatePassBandwidth(
    pass: Pick<RGPassPlan, 'reads' | 'writes'>,
    resources: Map<string, RGResourceInfo>
): number {
    let total = 0;
    for (const name of pass.reads ?? []) {
        total += resources.get(name)?.bytes ?? 0;
    }
    for (const name of pass.writes ?? []) {
        total += resources.get(name)?.bytes ?? 0;
    }
    return total;
}

/**
 * 采集统计的输入。
 * @group 帧图
 */
export interface FrameGraphStatsInput {
    frameId: number;
    result: RGCompileResult;
    alias: RGAliasPlan | null;
    /** 本帧实际执行的 Pass 名（顺序不重要）。 */
    executed: readonly string[];
    /** 本帧因缺实现而跳过的 Pass。 */
    skipped: readonly string[];
    /** GPU 毫秒（按 Pass 名索引；无计时时省略）。 */
    gpuMs?: ReadonlyMap<string, number>;
    /** CPU 录制毫秒（按 Pass 名索引）。 */
    cpuMs?: ReadonlyMap<string, number>;
    /**
     * 本帧 uniform arena 的统计（Phase C6）。
     *
     * 只需要这三个字段，避免 stats 模块依赖 `Renderer` / `UniformArena` 实现。
     */
    uniformArena?: { slotsUsed: number; usedBytes: number; overflowSlots: number };
}

/**
 * 构建统计快照。
 *
 * @remarks
 * - `gpuMs` 缺省或某 Pass 没有值时，该 Pass 的 `gpuMs` 为 `null`；
 * - `gpuTiming` 为 true 仅当至少一个 Pass 拿到了 GPU 毫秒。
 * @param input 采集输入
 * @returns 统计快照
 * @group 帧图
 */
export function buildFrameGraphStats(input: FrameGraphStatsInput): FrameGraphStatsSnapshot {
    const resources = new Map(input.result.resources.map(r => [r.name, r] as const));
    const executed = new Set(input.executed);

    const passes: FrameGraphPassStats[] = [];
    let totalGpuMs = 0;
    let gpuTiming = false;

    for (const plan of input.result.passes) {
        if (!executed.has(plan.name)) continue;
        const gpuMs = input.gpuMs?.get(plan.name);
        if (gpuMs !== undefined) {
            gpuTiming = true;
            totalGpuMs += gpuMs;
        }
        passes.push({
            name: plan.name,
            gpuMs: gpuMs ?? null,
            cpuMs: input.cpuMs?.get(plan.name) ?? 0,
            bandwidthBytes: estimatePassBandwidth(plan, resources),
            reads: [...plan.reads],
            writes: [...plan.writes],
        });
    }

    const alias = input.alias;
    return {
        frameId: input.frameId,
        gpuTiming,
        passes,
        executedPasses: passes.length,
        skippedPasses: input.skipped.length,
        transientBytes: alias?.logicalBytes ?? input.result.diagnostics.transientBytes,
        physicalBytes: alias?.physicalBytes ?? input.result.diagnostics.transientBytes,
        savedBytes: alias?.savedBytes ?? 0,
        peakTransientBytes: input.result.diagnostics.peakTransientBytes,
        totalGpuMs,
        uniformSlots: input.uniformArena?.slotsUsed ?? 0,
        uniformBytes: input.uniformArena?.usedBytes ?? 0,
        uniformOverflowFallbacks: input.uniformArena?.overflowSlots ?? 0,
    };
}

/**
 * 合并多份快照（多视口用：各计数字段求和、取最大帧号）。
 * @param snapshots 快照数组
 * @returns 合并后的快照
 * @group 帧图
 */
export function mergeFrameGraphStats(
    snapshots: readonly FrameGraphStatsSnapshot[]
): FrameGraphStatsSnapshot {
    if (snapshots.length === 0) return emptyFrameGraphStats();
    if (snapshots.length === 1) return snapshots[0];

    const merged = emptyFrameGraphStats(snapshots[0].frameId);
    merged.gpuTiming = snapshots.some(s => s.gpuTiming);
    for (const snapshot of snapshots) {
        merged.passes.push(...snapshot.passes);
        merged.executedPasses += snapshot.executedPasses;
        merged.skippedPasses += snapshot.skippedPasses;
        merged.transientBytes += snapshot.transientBytes;
        merged.physicalBytes += snapshot.physicalBytes;
        merged.savedBytes += snapshot.savedBytes;
        merged.peakTransientBytes += snapshot.peakTransientBytes;
        merged.totalGpuMs += snapshot.totalGpuMs;
        merged.uniformSlots += snapshot.uniformSlots;
        merged.uniformBytes += snapshot.uniformBytes;
        merged.uniformOverflowFallbacks += snapshot.uniformOverflowFallbacks;
        if (snapshot.frameId > merged.frameId) merged.frameId = snapshot.frameId;
    }
    return merged;
}
