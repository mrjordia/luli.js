import { ATTACHMENT_LOAD_OP, ATTACHMENT_STORE_OP } from '../../constant';
import { COLOR_SPACE } from '../../color/color-space';
import { estimateTextureBytes } from '../render/texture-bytes';
import {
    RG_COMPILE_ERROR,
    RG_RESOURCE_LIFETIME,
    RGAttachmentOps,
    RGCompileDiagnostics,
    RGCompileError,
    RGCompileInput,
    RGCompileResult,
    RGPassDesc,
    RGPassPlan,
    RGResourceInfo,
    RGTextureDesc,
} from './frame-graph-types';

/**
 *
 * 纯函数：输入资源与 Pass 声明，输出**确定的执行顺序 + 裁剪结果 + 生命周期 + ops**。
 * 不创建任何 GPU 资源，也不关心 Pass 内部如何绘制。
 */

/**
 * 计算资源尺寸（`fixedSize` 优先，其次按 `scale` 缩放视口）。
 * @param desc 资源描述
 * @param viewWidth 视口宽度（像素）
 * @param viewHeight 视口高度（像素）
 * @returns 计算后的宽高与采样数
 * @group 帧图
 */
export function resolveResourceSize(
    desc: RGTextureDesc,
    viewWidth: number,
    viewHeight: number
): { width: number; height: number; sampleCount: number } {
    const sampleCount = Math.max(1, Math.floor(desc.sampleCount ?? 1));
    if (desc.fixedSize) {
        return {
            width: Math.max(0, Math.floor(desc.fixedSize.width)),
            height: Math.max(0, Math.floor(desc.fixedSize.height)),
            sampleCount,
        };
    }
    const scale = Number.isFinite(desc.scale) ? (desc.scale as number) : 1;
    const safeScale = Math.max(0, scale);
    return {
        width: Math.max(0, Math.floor(viewWidth * safeScale)),
        height: Math.max(0, Math.floor(viewHeight * safeScale)),
        sampleCount,
    };
}

interface PreparedResource {
    name: string;
    desc: RGTextureDesc;
    lifetime: RG_RESOURCE_LIFETIME;
    width: number;
    height: number;
    sampleCount: number;
    bytes: number;
}

function prepareResources(
    input: RGCompileInput,
    viewWidth: number,
    viewHeight: number
): Map<string, PreparedResource> {
    const result = new Map<string, PreparedResource>();
    for (const raw of input.resources) {
        if (!raw.name) {
            throw new RGCompileError(
                RG_COMPILE_ERROR.UNKNOWN_RESOURCE,
                '资源声明缺少 name',
                { resource: raw }
            );
        }
        if (result.has(raw.name)) {
            throw new RGCompileError(
                RG_COMPILE_ERROR.DUPLICATE_RESOURCE,
                `资源重复声明：${raw.name}`,
                { resource: raw.name }
            );
        }
        const size = resolveResourceSize(raw, viewWidth, viewHeight);
        result.set(raw.name, {
            name: raw.name,
            desc: { ...raw, colorSpace: raw.colorSpace ?? COLOR_SPACE.LINEAR_SRGB },
            lifetime: raw.lifetime ?? RG_RESOURCE_LIFETIME.TRANSIENT,
            width: size.width,
            height: size.height,
            sampleCount: size.sampleCount,
            bytes: estimateTextureBytes(raw.format, size.width, size.height, size.sampleCount),
        });
    }
    return result;
}

/** 校验 Pass 名与资源引用；返回启用（未关闭）的 Pass。 */
function validatePasses(
    input: RGCompileInput,
    resources: Map<string, PreparedResource>
): { enabled: RGPassDesc[]; culled: string[]; declaredNames: Set<string> } {
    const declaredNames = new Set<string>();
    const culled: string[] = [];
    const enabled: RGPassDesc[] = [];

    for (const pass of input.passes) {
        if (!pass.name) {
            throw new RGCompileError(
                RG_COMPILE_ERROR.DUPLICATE_PASS,
                'Pass 声明缺少 name',
                { pass: pass }
            );
        }
        if (declaredNames.has(pass.name)) {
            throw new RGCompileError(
                RG_COMPILE_ERROR.DUPLICATE_PASS,
                `Pass 重复声明：${pass.name}`,
                { pass: pass.name }
            );
        }
        declaredNames.add(pass.name);
        if (pass.enabled === false) {
            culled.push(pass.name);
            continue;
        }
        enabled.push(pass);
    }

    for (const pass of enabled) {
        for (const key of [...(pass.reads ?? []), ...(pass.writes ?? [])]) {
            if (!resources.has(key)) {
                throw new RGCompileError(
                    RG_COMPILE_ERROR.UNKNOWN_RESOURCE,
                    `Pass「${pass.name}」引用了未声明的资源：${key}`,
                    { pass: pass.name, resource: key }
                );
            }
        }
        for (const dep of pass.after ?? []) {
            if (!declaredNames.has(dep)) {
                throw new RGCompileError(
                    RG_COMPILE_ERROR.UNKNOWN_PASS_AFTER,
                    `Pass「${pass.name}」的 after 引用了不存在的 Pass：${dep}`,
                    { pass: pass.name, after: dep }
                );
            }
        }
    }

    return { enabled, culled, declaredNames };
}

/**
 * 可达性分析：从「输出根」反向保留 Pass 与资源。
 *
 * - `EXTERNAL` 资源始终保留；
 * - `outputs` 省略时，取「被写但从不被读」的终端资源；
 * - Pass 被保留 ⇔ 它写入了已保留资源；被保留 Pass 的读取资源随之保留。
 */
function findReachable(
    passes: readonly RGPassDesc[],
    resources: Map<string, PreparedResource>,
    outputs: readonly string[]
): { keptPasses: Set<string>; keptResources: Set<string> } {
    const keptResources = new Set<string>();
    for (const resource of resources.values()) {
        if (resource.lifetime === RG_RESOURCE_LIFETIME.EXTERNAL) {
            keptResources.add(resource.name);
        }
    }
    for (const name of outputs) keptResources.add(name);

    const keptPasses = new Set<string>();
    let changed = true;
    while (changed) {
        changed = false;
        for (const pass of passes) {
            if (keptPasses.has(pass.name)) continue;
            const writes = pass.writes ?? [];
            if (!writes.some(key => keptResources.has(key))) continue;
            keptPasses.add(pass.name);
            changed = true;
            for (const key of pass.reads ?? []) {
                if (!keptResources.has(key)) {
                    keptResources.add(key);
                    changed = true;
                }
            }
        }
    }
    return { keptPasses, keptResources };
}

/**
 * 依赖排序：资源「写 → 读」边 + 显式 `after` 边，Kahn 拓扑排序。
 *
 * - 同优先级按**声明顺序**稳定排序（确定性强，可单测）；
 * - 有环时抛 `RG_COMPILE_ERROR.CYCLE` 并列出参与环的 Pass。
 */
function sortPasses(
    keptPasses: readonly RGPassDesc[],
    resources: Map<string, PreparedResource>,
    keptResources: Set<string>
): RGPassDesc[] {
    const count = keptPasses.length;
    const byName = new Map<string, number>();
    keptPasses.forEach((pass, index) => byName.set(pass.name, index));

    const adjacency: number[][] = Array.from({ length: count }, () => []);
    const indegree: number[] = new Array(count).fill(0);
    const edges = new Set<string>();

    const addEdge = (from: number, to: number): void => {
        if (from === to) return;
        const key = `${from}>${to}`;
        if (edges.has(key)) return;
        edges.add(key);
        adjacency[from].push(to);
        indegree[to]++;
    };

    // 写 → 读 边
    for (const resource of resources.values()) {
        if (!keptResources.has(resource.name)) continue;
        const writers: number[] = [];
        const readers: number[] = [];
        keptPasses.forEach((pass, index) => {
            if ((pass.writes ?? []).includes(resource.name)) writers.push(index);
            if ((pass.reads ?? []).includes(resource.name)) readers.push(index);
        });
        for (const writer of writers) {
            for (const reader of readers) addEdge(writer, reader);
        }
    }

    // 显式 after 边（仅当两端都保留）
    keptPasses.forEach((pass, index) => {
        for (const dep of pass.after ?? []) {
            const from = byName.get(dep);
            if (from !== undefined) addEdge(from, index);
        }
    });

    const ready: number[] = [];
    for (let i = 0; i < count; i++) if (indegree[i] === 0) ready.push(i);

    const order: number[] = [];
    while (ready.length > 0) {
        // 稳定的声明顺序优先
        ready.sort((a, b) => a - b);
        const current = ready.shift() as number;
        order.push(current);
        for (const next of adjacency[current]) {
            indegree[next]--;
            if (indegree[next] === 0) ready.push(next);
        }
    }

    if (order.length !== count) {
        const cycle = keptPasses
            .filter((_, index) => indegree[index] > 0)
            .map(pass => pass.name);
        throw new RGCompileError(
            RG_COMPILE_ERROR.CYCLE,
            `Pass 依赖存在环：${cycle.join(' → ')}`,
            { cycle }
        );
    }

    return order.map(index => keptPasses[index]);
}

/**
 * 推导单个附件的 `loadOp` / `storeOp`（ADR-0002 §5.4）。
 *
 * @remarks
 * 外部 / 持久资源保持 load/store（清屏交由既有令牌决定）；
 * 瞬态资源首次写入清屏、最后一次使用后丢弃。
 * @param lifetime 资源生命周期
 * @param isFirstWrite 是否为该资源的首次写入
 * @param isLastUse 是否为该资源的最后一次使用
 * @returns 附件的加载 / 存储操作，以及是否为推导值（`derived`）
 * @group 帧图
 */
export function deriveAttachmentOps(
    lifetime: RG_RESOURCE_LIFETIME,
    isFirstWrite: boolean,
    isLastUse: boolean
): RGAttachmentOps {
    if (lifetime === RG_RESOURCE_LIFETIME.EXTERNAL) {
        // 外部资源：清屏由既有 ClearPass / OutputPass 的令牌决定
        return {
            loadOp: ATTACHMENT_LOAD_OP.LOAD,
            storeOp: ATTACHMENT_STORE_OP.STORE,
            derived: false,
        };
    }
    if (lifetime === RG_RESOURCE_LIFETIME.PERSISTENT) {
        // 跨帧保留，本图不清理
        return {
            loadOp: ATTACHMENT_LOAD_OP.LOAD,
            storeOp: ATTACHMENT_STORE_OP.STORE,
            derived: false,
        };
    }
    return {
        loadOp: isFirstWrite ? ATTACHMENT_LOAD_OP.CLEAR : ATTACHMENT_LOAD_OP.LOAD,
        storeOp: isLastUse ? ATTACHMENT_STORE_OP.DISCARD : ATTACHMENT_STORE_OP.STORE,
        derived: true,
    };
}

/** 终端资源：被写但从不被读（`outputs` 省略时的默认根）。 */
function collectTerminalOutputs(
    passes: readonly RGPassDesc[],
    resources: Map<string, PreparedResource>
): string[] {
    const read = new Set<string>();
    for (const pass of passes) {
        for (const key of pass.reads ?? []) read.add(key);
    }
    const terminals: string[] = [];
    for (const pass of passes) {
        for (const key of pass.writes ?? []) {
            if (!read.has(key) && resources.has(key)) terminals.push(key);
        }
    }
    return terminals;
}

/**
 * 编译 Frame Graph。
 *
 * @remarks
 * 纯函数：相同输入必然得到相同输出（顺序、裁剪、ops 全部确定）。
 * 只做「声明 → 计划」，不创建 GPU 资源、不录制命令。
 * @param input 编译输入（资源 / Pass 声明、尺寸、输出根等）
 * @returns 排序后的 Pass 计划、资源信息与诊断
 * @group 帧图
 */
export function compileFrameGraph(input: RGCompileInput): RGCompileResult {
    const viewWidth = Math.max(0, Math.floor(input.width));
    const viewHeight = Math.max(0, Math.floor(input.height));

    const resources = prepareResources(input, viewWidth, viewHeight);
    const { enabled, culled } = validatePasses(input, resources);

    // 输出根
    const explicitOutputs = input.outputs ? [...input.outputs] : [];
    for (const name of explicitOutputs) {
        if (!resources.has(name)) {
            throw new RGCompileError(
                RG_COMPILE_ERROR.UNKNOWN_RESOURCE,
                `outputs 引用了未声明的资源：${name}`,
                { resource: name }
            );
        }
    }
    const outputs = explicitOutputs.length > 0
        ? explicitOutputs
        : collectTerminalOutputs(enabled, resources);

    // 裁剪
    const { keptPasses, keptResources } = findReachable(enabled, resources, outputs);
    const kept = enabled.filter(pass => keptPasses.has(pass.name));

    const disabledPasses = culled;
    const unreachablePasses = enabled
        .filter(pass => !keptPasses.has(pass.name))
        .map(pass => pass.name);
    const culledPassSet = new Set([...disabledPasses, ...unreachablePasses]);
    const culledPasses = input.passes
        .filter(pass => culledPassSet.has(pass.name))
        .map(pass => pass.name);

    // 排序
    const ordered = sortPasses(kept, resources, keptResources);

    // 生命周期
    const info = new Map<string, RGResourceInfo>();
    for (const resource of resources.values()) {
        const isCulled = !keptResources.has(resource.name)
            && resource.lifetime !== RG_RESOURCE_LIFETIME.EXTERNAL;
        info.set(resource.name, {
            name: resource.name,
            desc: resource.desc,
            lifetime: resource.lifetime,
            width: resource.width,
            height: resource.height,
            sampleCount: resource.sampleCount,
            bytes: resource.bytes,
            culled: isCulled,
            firstWriteIndex: null,
            lastUseIndex: null,
            writers: [],
            readers: [],
        });
    }

    // 第一遍：生命周期（必须先完成，否则早期 Pass 的 ops 看不到后续使用）
    ordered.forEach((pass, index) => {
        for (const key of pass.writes ?? []) {
            const entry = info.get(key);
            if (!entry) continue;
            entry.writers.push(pass.name);
            if (entry.firstWriteIndex === null) entry.firstWriteIndex = index;
            entry.lastUseIndex = Math.max(entry.lastUseIndex ?? -1, index);
        }
        for (const key of pass.reads ?? []) {
            const entry = info.get(key);
            if (!entry) continue;
            entry.readers.push(pass.name);
            entry.lastUseIndex = Math.max(entry.lastUseIndex ?? -1, index);
        }
    });

    // 第二遍：ops（此时 firstWrite / lastUse 已是全帧结论）
    const passes: RGPassPlan[] = ordered.map((pass, index) => {
        const writes = [...(pass.writes ?? [])];
        const reads = [...(pass.reads ?? [])];
        const readSet = new Set(reads);
        const ops: Record<string, RGAttachmentOps> = {};
        for (const key of writes) {
            const entry = info.get(key);
            if (!entry) continue;
            ops[key] = deriveAttachmentOps(
                entry.lifetime,
                // 同 Pass 内既读又写（ping-pong）时不能清屏，否则会破坏输入
                entry.firstWriteIndex === index && !readSet.has(key),
                entry.lastUseIndex === index
            );
        }
        return { name: pass.name, index, reads, writes, ops };
    });

    // 诊断
    const allResources = [...info.values()];
    const culledResources = allResources.filter(r => r.culled).map(r => r.name);
    const transientResources = allResources.filter(
        r => !r.culled && r.lifetime === RG_RESOURCE_LIFETIME.TRANSIENT
    );
    const transientBytes = transientResources.reduce((sum, r) => sum + r.bytes, 0);

    // 峰值：按 [firstWrite, lastUse] 区间做差分（别名前的理论下界）
    const slots = new Array<number>(passes.length + 2).fill(0);
    for (const resource of transientResources) {
        const start = resource.firstWriteIndex ?? 0;
        const end = resource.lastUseIndex;
        if (end === null || end < start) continue;
        slots[start] += resource.bytes;
        if (end + 1 < slots.length) slots[end + 1] -= resource.bytes;
    }
    let running = 0;
    let peakTransientBytes = 0;
    for (const delta of slots) {
        running += delta;
        if (running > peakTransientBytes) peakTransientBytes = running;
    }

    const writeConflicts = allResources
        .filter(r => !r.culled && r.writers.length > 1)
        .map(r => ({ resource: r.name, passes: [...r.writers] }));

    const diagnostics: RGCompileDiagnostics = {
        totalPasses: input.passes.length,
        executedPasses: passes.length,
        culledPasses,
        disabledPasses,
        unreachablePasses,
        culledResources,
        transientBytes,
        peakTransientBytes,
        writeConflicts,
    };

    return { passes, resources: allResources, diagnostics };
}


