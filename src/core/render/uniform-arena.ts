import { Nullable } from '../../util/nullable';

/**
 *
 * 设计目标（契约 C-U1 / C-U2 / C-U3）：
 *
 * - **一 Pass 一槽位**：每次 `alloc()` 返回互不重叠的偏移；
 * - **录制期写 CPU 暂存，帧末一次 flush**：`flush()` 只上传本帧实际使用的连续区间；
 * - **帧环形**：`frames` 帧内互不覆盖，避免 GPU 仍在读取上一帧数据。
 *
 * 本类**不依赖 WebGPU**：只维护 CPU 侧镜像与偏移分配，
 * 真正的 `writeBuffer` 由外部注入的 `write` 回调完成（C3 接到 `GPUBufferResource`）。
 */

/** 默认 struct 大小：`resolution`(vec2f) + pad + `p0`(vec4f) + `p1`(vec4f) = 48B。 */
export const DEFAULT_UNIFORM_STRUCT_BYTES = 48;
/** 默认每帧槽位数。 */
export const DEFAULT_UNIFORM_SLOTS_PER_FRAME = 64;
/** 默认帧环形数（2 为下限）。 */
export const DEFAULT_UNIFORM_FRAMES = 3;
/** WebGPU 默认 `minUniformBufferOffsetAlignment`。 */
export const DEFAULT_UNIFORM_ALIGNMENT = 256;

/** 向上对齐到 `alignment` 的整数倍。 */
export function alignUp(value: number, alignment: number): number {
    if (!(alignment > 0)) return value;
    return Math.ceil(value / alignment) * alignment;
}

/** 分配到的 uniform 槽位。 */
export interface UniformSlot {
    /** 本帧内的绝对字节偏移（可直接作为 dynamic offset）；溢出兜底时为 `-1`。 */
    offset: number;
    /** 该槽的 CPU 视图，长度 = `structFloats`。 */
    data: Float32Array;
    /**
     * 是否为「溢出兜底」槽位。
     *
     * `arena` 不扩容（扩容会重建 buffer 使上一帧 bind group 失效），
     * 因此 `fallback === true` 时调用方需为该 Pass 单独创建一次性 buffer。
     */
    fallback: boolean;
}

/** 统计快照。 */
export interface UniformArenaStats {
    /** 累计帧数（每次 `beginFrame` +1）。 */
    frameNumber: number;
    /** 当前环形索引（`0 .. frames-1`）。 */
    ringIndex: number;
    /** 本帧已分配槽位数。 */
    slotsUsed: number;
    /** 每帧槽位上限。 */
    slotsPerFrame: number;
    /** 环形总槽位数（`slotsPerFrame * frames`）。 */
    slotsTotal: number;
    /** 单槽字节数（stride）。 */
    strideBytes: number;
    /** 每个槽可写 float 数。 */
    structFloats: number;
    /** 环形总容量字节。 */
    capacityBytes: number;
    /** 本帧已用字节（含对齐填充）。 */
    usedBytes: number;
    /** 累计溢出槽位数。 */
    overflowSlots: number;
    /** 累计 flush 次数。 */
    flushCount: number;
    /** 最近一次 flush 上传字节数。 */
    lastFlushBytes: number;
}

/** 构造参数。 */
export interface UniformArenaOptions {
    /** 单槽数据大小（字节）；默认 48。必须能放进一个 stride。 */
    structBytes?: number;
    /** 动态偏移对齐；默认 256（`device.limits.minUniformBufferOffsetAlignment`）。 */
    alignment?: number;
    /** 每帧槽位上限；默认 64。 */
    slotsPerFrame?: number;
    /** 帧环形数；默认 3，最小 2。 */
    frames?: number;
    /**
     * 上传回调：`data` 恰好是本帧使用的连续区间，`byteOffset` 为该区间在 GPU buffer 中的字节偏移。
     *
     * 未提供时 `flush()` 只更新统计（纯 CPU 使用 / 单测）。
     */
    write?: (data: Float32Array, byteOffset: number) => void;
    /** 告警出口；默认 `console.warn`。 */
    warn?: (message: string) => void;
}

/**
 * Uniform 参数环形 arena：按帧对齐分配并批量上传 uniform 数据（后处理 / 每 Pass 参数）。
 * @group 渲染管
 */
export class UniformArena {
    private readonly _structFloats: number;
    private readonly _strideFloats: number;
    private readonly _strideBytes: number;
    private readonly _slotsPerFrame: number;
    private readonly _frames: number;
    private readonly _write: Nullable<UniformArenaOptions['write']>;
    private readonly _warn: (message: string) => void;

    /** CPU 镜像（整个环形）。 */
    private _mirror: Float32Array;
    private _frameNumber = 0;
    private _ringIndex = 0;
    private _usedSlots = 0;
    private _overflowSlots = 0;
    private _flushCount = 0;
    private _lastFlushBytes = 0;
    private _overflowWarnedThisFrame = false;
    private _destroyed = false;

    constructor(options: UniformArenaOptions = {}) {
        const structBytes = Math.max(16, Math.floor(options.structBytes ?? DEFAULT_UNIFORM_STRUCT_BYTES));
        const alignment = Math.max(1, Math.floor(options.alignment ?? DEFAULT_UNIFORM_ALIGNMENT));

        // 同时满足 WGSL struct 16B 对齐与动态偏移对齐
        this._strideBytes = alignUp(alignUp(structBytes, 16), alignment);
        this._structFloats = structBytes / 4;
        this._strideFloats = this._strideBytes / 4;

        this._slotsPerFrame = Math.max(1, Math.floor(options.slotsPerFrame ?? DEFAULT_UNIFORM_SLOTS_PER_FRAME));
        const frames = Math.floor(options.frames ?? DEFAULT_UNIFORM_FRAMES);
        this._frames = Math.max(2, frames);
        this._write = options.write ?? null;
        this._warn = options.warn ?? ((message: string) => console.warn(message));

        if (frames < 2) {
            this._warn(`[UniformArena] frames=${frames} 过小，已钳制为 2（帧环形至少需要 2 帧）`);
        }

        this._mirror = new Float32Array(this._strideFloats * this._slotsPerFrame * this._frames);
    }

    public get strideBytes(): number { return this._strideBytes; }
    public get structFloats(): number { return this._structFloats; }
    public get slotsPerFrame(): number { return this._slotsPerFrame; }
    public get frames(): number { return this._frames; }
    public get capacityBytes(): number { return this._mirror.byteLength; }
    public get destroyed(): boolean { return this._destroyed; }
    /** 当前环形索引（诊断用）。 */
    public get ringIndex(): number { return this._ringIndex; }
    /** 本帧已分配槽位数。 */
    public get slotsUsed(): number { return this._usedSlots; }

    /** 开始新的一帧：推进环形索引并清空本帧分配计数。 */
    public beginFrame(): void {
        if (this._destroyed) return;
        this._ringIndex = this._frameNumber % this._frames;
        this._frameNumber++;
        this._usedSlots = 0;
        this._overflowWarnedThisFrame = false;
    }

    /**
     * 申请一个槽位。
     *
     * @param floatCount 需要写入的 float 数；省略时用 `structFloats`
     * @throws 当 `floatCount > structFloats`（说明该 Pass 需要更大的 struct）
     */
    public alloc(floatCount: number = this._structFloats): UniformSlot {
        if (this._destroyed) throw new Error('[UniformArena] 已销毁，不能再分配');

        const floats = Math.max(1, Math.ceil(floatCount));
        if (floats > this._structFloats) {
            throw new Error(
                `[UniformArena] 请求 ${floats} 个 float 超过单槽容量 ${this._structFloats}；`
                + '请增大 structBytes 或拆分参数'
            );
        }

        if (this._usedSlots >= this._slotsPerFrame) {
            this._overflowSlots++;
            if (!this._overflowWarnedThisFrame) {
                this._overflowWarnedThisFrame = true;
                this._warn(
                    `[UniformArena] 本帧槽位耗尽（上限 ${this._slotsPerFrame}），`
                    + '已回退为一次性 buffer；请增大 slotsPerFrame'
                );
            }
            return { offset: -1, data: new Float32Array(this._structFloats), fallback: true };
        }

        const slotIndex = this._usedSlots++;
        const baseFloat = this._ringIndex * this._slotsPerFrame * this._strideFloats
            + slotIndex * this._strideFloats;
        return {
            offset: baseFloat * 4,
            data: this._mirror.subarray(baseFloat, baseFloat + this._structFloats),
            fallback: false,
        };
    }

    /**
     * 上传本帧使用的连续区间（一次 `write`）。
     *
     * 未使用任何槽位时不做任何事；未注入 `write` 时只更新统计。
     */
    public flush(): void {
        if (this._destroyed || this._usedSlots === 0) return;

        const baseFloat = this._ringIndex * this._slotsPerFrame * this._strideFloats;
        const usedFloats = this._usedSlots * this._strideFloats;
        const data = this._mirror.subarray(baseFloat, baseFloat + usedFloats);
        const byteOffset = baseFloat * 4;

        this._write?.(data, byteOffset);
        this._flushCount++;
        this._lastFlushBytes = usedFloats * 4;
    }

    /** 统计快照。 */
    public get stats(): UniformArenaStats {
        return {
            frameNumber: this._frameNumber,
            ringIndex: this._ringIndex,
            slotsUsed: this._usedSlots,
            slotsPerFrame: this._slotsPerFrame,
            slotsTotal: this._slotsPerFrame * this._frames,
            strideBytes: this._strideBytes,
            structFloats: this._structFloats,
            capacityBytes: this.capacityBytes,
            usedBytes: this._usedSlots * this._strideBytes,
            overflowSlots: this._overflowSlots,
            flushCount: this._flushCount,
            lastFlushBytes: this._lastFlushBytes,
        };
    }

    /** 释放 CPU 镜像（GPU buffer 由 `write` 回调的所有者负责）。 */
    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        this._mirror = new Float32Array(0);
        this._usedSlots = 0;
    }
}

