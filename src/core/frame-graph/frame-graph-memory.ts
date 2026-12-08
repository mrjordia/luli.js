import {
    RGCompileResult,
    RG_RESOURCE_LIFETIME,
    RGResourceInfo,
} from './frame-graph-types';

/**
 * 目标：把「生命周期不重叠、且形状一致」的 transient 资源映射到同一块物理纹理，
 * 从而把显存从「一 effect 一 RT」降到按峰值占用。
 *
 * 只做规划，不创建 GPU 资源；物理纹理创建工作在 `frame-graph-executor.ts`。
 */

/**
 * 一个物理槽位（= 一块真实纹理）。
 * @group 帧图
 */
export interface RGAliasSlot {
    /** 槽位序号（0 起，确定性分配）。 */
    id: number;
    /** 形状键：`format|widthxheight|sampleCount`。 */
    key: string;
    format: string;
    width: number;
    height: number;
    sampleCount: number;
    /** 单块纹理字节数。 */
    bytes: number;
    /** 映射到该槽位的逻辑资源（按首次使用顺序）。 */
    resources: string[];
}

/**
 * 别名规划结果。
 * @group 帧图
 */
export interface RGAliasPlan {
    /** 逻辑资源 → 槽位 id（仅参与别名的 transient 资源）。 */
    slotOf: Map<string, number>;
    slots: RGAliasSlot[];
    /** 未参与别名的资源及原因。 */
    excluded: { name: string; reason: 'external' | 'persistent' | 'culled' | 'no-interval' }[];
    /** 参与别名的逻辑资源总字节。 */
    logicalBytes: number;
    /** 物理纹理总字节。 */
    physicalBytes: number;
    /** 别名节省的字节。 */
    savedBytes: number;
}

/**
 * 生成资源形状键（`format|宽x高|采样数`）：只有形状完全一致的资源才能共用物理纹理。
 * @param resource 资源信息
 * @returns 形状键字符串
 * @group 帧图
 */
export function resourceShapeKey(resource: RGResourceInfo): string {
    return `${resource.desc.format}|${resource.width}x${resource.height}|${resource.sampleCount}`;
}

interface Candidate {
    resource: RGResourceInfo;
    start: number;
    end: number;
    key: string;
}

/**
 * 规划瞬态资源别名。
 *
 * @remarks
 * 规则：
 * 1. 只有 `TRANSIENT` 且未被裁剪、且区间有效的资源参与；
 * 2. 形状键（format / 尺寸 / 采样数）相同的资源才可共用；
 * 3. 区间 `[firstWrite, lastUse]` 不重叠才可复用（`slotEnd < start`）；
 * 4. 复用选择「最早结束的空闲槽位」，保证确定性。
 * @param result 帧图编译结果
 * @returns 别名规划（逻辑 / 物理字节、槽位映射与排除原因）
 * @group 帧图
 */
export function planAliases(result: RGCompileResult): RGAliasPlan {
    const excluded: RGAliasPlan['excluded'] = [];
    const candidates: Candidate[] = [];

    for (const resource of result.resources) {
        if (resource.culled) {
            excluded.push({ name: resource.name, reason: 'culled' });
            continue;
        }
        if (resource.lifetime === RG_RESOURCE_LIFETIME.EXTERNAL) {
            excluded.push({ name: resource.name, reason: 'external' });
            continue;
        }
        if (resource.lifetime === RG_RESOURCE_LIFETIME.PERSISTENT) {
            excluded.push({ name: resource.name, reason: 'persistent' });
            continue;
        }
        const start = resource.firstWriteIndex;
        const end = resource.lastUseIndex;
        if (start === null || end === null || end < start) {
            excluded.push({ name: resource.name, reason: 'no-interval' });
            continue;
        }
        candidates.push({ resource, start, end, key: resourceShapeKey(resource) });
    }

    // 确定性：按首次使用顺序，再按资源名
    candidates.sort((a, b) => {
        if (a.start !== b.start) return a.start - b.start;
        return a.resource.name.localeCompare(b.resource.name);
    });

    const slotOf = new Map<string, number>();
    const slots: RGAliasSlot[] = [];
    /** 每个槽位当前占用的最后区间结束点 */
    const slotEnds: number[] = [];

    let logicalBytes = 0;
    for (const candidate of candidates) {
        const { resource, start, end, key } = candidate;
        logicalBytes += resource.bytes;

        let slotIndex = -1;
        for (let i = 0; i < slots.length; i++) {
            if (slots[i].key !== key) continue;
            if (slotEnds[i] >= start) continue;
            // 选择最早结束的空闲槽位（best-fit by end）
            if (slotIndex === -1 || slotEnds[i] < slotEnds[slotIndex]) slotIndex = i;
        }

        if (slotIndex === -1) {
            slotIndex = slots.length;
            slots.push({
                id: slotIndex,
                key,
                format: resource.desc.format,
                width: resource.width,
                height: resource.height,
                sampleCount: resource.sampleCount,
                bytes: resource.bytes,
                resources: [],
            });
            slotEnds.push(end);
        } else {
            slotEnds[slotIndex] = end;
        }

        slots[slotIndex].resources.push(resource.name);
        slotOf.set(resource.name, slotIndex);
    }

    const physicalBytes = slots.reduce((sum, slot) => sum + slot.bytes, 0);

    return {
        slotOf,
        slots,
        excluded,
        logicalBytes,
        physicalBytes,
        savedBytes: Math.max(0, logicalBytes - physicalBytes),
    };
}
