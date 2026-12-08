import { RGPassIO } from './frame-graph-executor';
import { RGPassDesc, RGTextureDesc, RG_RESOURCE_LIFETIME } from './frame-graph-types';
import { COLOR_SPACE } from '../../color/color-space';

/**
 * 统一后处理链。
 *
 * 设计目标：effect 只声明「需要哪些资源 / 哪些 Pass」，由链负责：
 * - 把 effect 串起来（前一个的输出 = 后一个的输入）；
 * - 统一资源命名与格式（中间链恒 `rgba16float` + `LINEAR_SRGB`）；
 * - 关闭的 effect 自动跳过（不产生资源与 Pass）。
 *
 * 本文件是**纯构建器**：只产出声明数据，不创建 GPU 资源、不录制命令。
 */

/**
 * 链内中间资源的默认格式（ADR-0002 §5.3）。
 * @group 帧图
 */
export const POST_CHAIN_FORMAT = 'rgba16float';

/**
 * effect 声明上下文（由链在构建时提供给每个 effect）。
 * @group 帧图
 */
export interface RGPostEffectContext {
    /** 当前链输入资源名。 */
    readonly input: string;
    /** 生成带 effect 前缀的唯一名字（用于 Pass 名）。 */
    name(suffix: string): string;
    /**
     * 该外部输入是否可用（例如 `scene.depth`）。
     *
     * 不可用时 effect 应「不声明任何资源/Pass」以直通，
     * 由链记录为跳过，而不是让编译失败。
     */
    hasInput(name: string): boolean;
    /** 声明一个中间资源（返回资源名）。 */
    resource(name: string, options?: { scale?: number; format?: string }): string;
    /** 声明本 effect 的输出资源（返回资源名）；每 effect 只能调用一次。 */
    output(options?: { scale?: number; format?: string }): string;
    /** 声明一个 Pass。 */
    pass(desc: RGPassDesc & { execute: (io: RGPassIO) => void }): void;
}

/**
 * 后处理效果（声明式）：只描述需要的资源与 Pass，不直接操作 GPU。
 * @group 帧图
 */
export interface RGPostEffect {
    readonly name: string;
    /** 关闭时不产生任何资源与 Pass。 */
    enabled: boolean;
    declare(context: RGPostEffectContext): void;
    /**
     * 影响**资源结构**的参数签名（如 Bloom 的 mip 级数）。
     * 变化时后处理链会重建资源；纯 uniform 参数不需要放进来。
     */
    resourceKey?(): string;
    /** 释放 effect 持有的 GPU 资源（可选）。 */
    destroy?(): void;
}

/**
 * 后处理链构建选项。
 * @group 帧图
 */
export interface RGChainBuildOptions {
    /** 链输入资源名（通常是 `scene.color`）。 */
    input: string;
    /** 链输入资源的格式（用于字节估算；默认 `POST_CHAIN_FORMAT`）。 */
    inputFormat?: string;
    /** 「全分辨率」基准尺寸。 */
    width: number;
    height: number;
    /** 效果列表（按数组顺序执行）。 */
    effects: readonly RGPostEffect[];
    /** 输出资源名前缀，默认 `post`（最终资源为 `<prefix>.<i>.out`）。 */
    prefix?: string;
    /**
     * 额外的**外部**资源声明（例如 `scene.depth`）。
     *
     * 由 `PostChainPass` 根据实际可用性注入；`ctx.hasInput()` 据此判断。
     */
    externalResources?: readonly RGTextureDesc[];
    /** 不可用的外部输入名（`hasInput()` 返回 false）。 */
    unavailableInputs?: readonly string[];
    /**
     * 链开始前的**前置 Pass**（S4：MSAA 深度解析）。
     *
     * 用于「把外部资源转换成 effect 需要的形态」——例如把多采样深度
     * 解析成单采样 `r32float`。前置 Pass 按数组顺序排在所有 effect Pass 之前。
     */
    prepasses?: readonly (RGPassDesc & { execute: (io: RGPassIO) => void })[];
    /**
     * 前置 Pass 产出的**瞬态资源声明**（S4）。
     *
     * 与 `externalResources` 的区别：这里声明的是链内 transient，
     * 会参与别名规划；名字必须由 effect 通过 `hasInput()` 能识别
     * （深度解析即复用 `scene.depth` 这个逻辑名）。
     */
    preResources?: readonly RGTextureDesc[];
}

/**
 * 后处理链构建结果。
 * @group 帧图
 */
export interface RGChainBuildResult {
    /** 链内声明的全部资源（外部 / 瞬态）。 */
    resources: RGTextureDesc[];
    /** 链内全部 Pass（前置 Pass + 各 effect Pass，按执行顺序）。 */
    passes: (RGPassDesc & { execute: (io: RGPassIO) => void })[];
    /** 链的最终资源名（无效果时等于 `input`）。 */
    finalResource: string;
    /** 实际参与的效果名（按顺序）。 */
    effects: string[];
}

/**
 * 构建后处理链（纯声明构建：只产出资源 / Pass 声明，不创建 GPU 资源、不录制命令）。
 *
 * @remarks
 * 规则：
 * 1. `enabled === false` 的 effect 完全跳过（不占资源、不占 Pass）；
 * 2. 每个 effect 的输出作为下一个 effect 的输入；
 * 3. 未声明则视为直通（输出 = 输入），便于渐进接入；
 * 4. 资源名带 `<prefix>.<effectIndex>.<name>` 前缀，保证链内唯一。
 * @param options 构建选项（输入、尺寸、effect 列表、外部 / 前置资源等）
 * @returns 资源与 Pass 声明、最终资源名与实际参与的效果列表
 * @group 帧图
 */
export function buildPostChain(options: RGChainBuildOptions): RGChainBuildResult {
    const prefix = options.prefix ?? 'post';
    // 链输入是**外部**资源（Canvas / CanvasGroup 目标 / 用户 RT），
    // 必须声明出来，否则 Pass 的 reads 校验会失败。
    const resources: RGTextureDesc[] = [{
        name: options.input,
        format: options.inputFormat ?? POST_CHAIN_FORMAT,
        colorSpace: COLOR_SPACE.LINEAR_SRGB,
        scale: 1,
        lifetime: RG_RESOURCE_LIFETIME.EXTERNAL,
    }];
    const passes: (RGPassDesc & { execute: (io: RGPassIO) => void })[] = [
        // S4：前置 Pass（如 MSAA 深度解析）必须排在最前
        ...(options.prepasses ?? []),
    ];
    const effects: string[] = [];

    // 前置 Pass 的瞬态输出（参与别名规划；名字通常与 effect 期望的逻辑名一致）
    for (const desc of options.preResources ?? []) {
        if (resources.some(r => r.name === desc.name)) continue;
        resources.push({
            ...desc,
            format: desc.format ?? POST_CHAIN_FORMAT,
            colorSpace: desc.colorSpace ?? COLOR_SPACE.LINEAR_SRGB,
            scale: desc.scale ?? 1,
            lifetime: RG_RESOURCE_LIFETIME.TRANSIENT,
        });
    }

    // 额外外部输入（如场景深度）：可用时声明为 EXTERNAL 资源
    const extraExternals = options.externalResources ?? [];
    const unavailable = new Set(options.unavailableInputs ?? []);
    for (const desc of extraExternals) {
        if (unavailable.has(desc.name)) continue;
        if (resources.some(r => r.name === desc.name)) continue;
        resources.push({ ...desc, lifetime: RG_RESOURCE_LIFETIME.EXTERNAL });
    }
    const availableInputs = new Set(resources.map(r => r.name));

    let current = options.input;

    options.effects.forEach((effect, index) => {
        if (!effect.enabled) return;
        effects.push(effect.name);

        const effectPrefix = `${prefix}.${index}`;
        let declaredOutput: string | null = null;

        const makeResource = (name: string, resourceOptions?: { scale?: number; format?: string }): string => {
            if (name === current || name === options.input) {
                throw new Error(
                    `[FrameGraph] effect「${effect.name}」不能复用链输入资源名「${name}」`
                );
            }
            resources.push({
                name,
                format: resourceOptions?.format ?? POST_CHAIN_FORMAT,
                colorSpace: COLOR_SPACE.LINEAR_SRGB,
                scale: resourceOptions?.scale ?? 1,
            });
            return name;
        };

        const context: RGPostEffectContext = {
            input: current,
            name: suffix => `${effectPrefix}.${suffix}`,
            hasInput: name => availableInputs.has(name) && !unavailable.has(name),
            resource: (name, resourceOptions) =>
                makeResource(`${effectPrefix}.${name}`, resourceOptions),
            output: resourceOptions => {
                if (declaredOutput !== null) {
                    throw new Error(`[FrameGraph] effect「${effect.name}」重复声明 output`);
                }
                declaredOutput = makeResource(`${effectPrefix}.out`, resourceOptions);
                return declaredOutput;
            },
            pass: desc => {
                passes.push(desc);
            },
        };

        effect.declare(context);

        // 未声明输出 → 直通
        current = declaredOutput ?? current;
    });

    // 链尾统一改名，便于 `OutputPass` / 调试识别
    const finalResource = current === options.input ? options.input : current;

    return { resources, passes, finalResource, effects };
}
