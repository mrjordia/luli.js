import { COLOR_PIPELINE_MODE, ResolvedColorManagementConfig } from '../../color/color-management';
import { COLOR_SPACE } from '../../color/color-space';

/**
 * 多视口渲染计划器（Multiview Planner）。
 *
 * 目标（见 `MULTIVIEW-CONTRACT.md` Multiview Phase 1）：
 *
 * - 把 `Engine` 内联的「共享 / 私有」判定提升为**纯函数**，可单测、可诊断；
 * - `AUTO` 决策必须与 Phase F 的现有实现**逐项一致**（不改变任何渲染结果）；
 * - 输出「是否共享 / 为什么没共享 / 谁负责最终输出 / 每个视口走哪条路径」。
 *
 * 本模块不依赖 WebGPU、不依赖 `RenderTarget` 实例；
 * 只接收描述符，便于在无设备环境下测试。
 */

/** 场景颜色目标形态。 */
export enum SCENE_TARGET_KIND {
    /** Canvas 级共享 HDR 目标（Engine 拥有）。 */
    SHARED_HDR = 'shared-hdr',
    /** 视口私有 HDR 目标。 */
    PRIVATE_HDR = 'private-hdr',
    /** 用户 RenderTarget。 */
    USER_RENDER_TARGET = 'user-render-target',
    /** 直接写 Canvas。 */
    CANVAS = 'canvas',
}

/** 最终输出目标形态。 */
export enum PRESENT_TARGET_KIND {
    /** 无需 OutputPass（材质已直接编码，或无线可输出）。 */
    NONE = 'none',
    /** 输出到 Canvas。 */
    CANVAS = 'canvas',
    /** 输出到 `renderTarget`（无后处理时即为最终目标）。 */
    RENDER_TARGET = 'render-target',
    /** 输出到 `outputTarget`。 */
    OUTPUT_TARGET = 'output-target',
}

/** 组级资源策略。Phase 1 只有 `AUTO` 参与实际决策。 */
export enum MULTIVIEW_RESOURCE_MODE {
    /** 按条件自动推导（当前行为）。 */
    AUTO = 'auto',
    /** 强制共享（条件不满足时仍回退，并记录原因）。 */
    SHARED = 'shared',
    /** 强制不共享。 */
    PRIVATE = 'private',
}

/** 未共享的原因（诊断用）。 */
export enum SHARE_FALLBACK_REASON {
    /** 已共享，无回退。 */
    NONE = 'none',
    /** 策略要求私有。 */
    POLICY_PRIVATE = 'policy-private',
    /** Canvas 输出视口少于 2 个。 */
    TOO_FEW_CANVAS_VIEWPORTS = 'too-few-canvas-viewports',
    /** 设备不支持 HDR（`rgba16float` RenderAttachment）。 */
    HDR_UNSUPPORTED = 'hdr-unsupported',
    /** 该视口不是 HDR。 */
    VIEW_NOT_HDR = 'view-not-hdr',
    /** 该视口有独立 `renderTarget`。 */
    VIEW_HAS_RENDER_TARGET = 'view-has-render-target',
    /** 该视口有 `outputTarget`。 */
    VIEW_HAS_OUTPUT_TARGET = 'view-has-output-target',
    /** 该视口有后处理。 */
    VIEW_HAS_POST_PROCESS = 'view-has-post-process',
    /** 输出参数（曝光/tonemap/dither/格式…）不一致。 */
    OUTPUT_CONFIG_MISMATCH = 'output-config-mismatch',
    /** Canvas 像素尺寸 <= 0。 */
    EMPTY_SIZE = 'empty-size',
    /** 共享目标创建失败。 */
    TARGET_CREATE_FAILED = 'target-create-failed',
    /** 请求了颜色/深度分离的「部分共享」；首期不支持。 */
    PARTIAL_SHARE_UNSUPPORTED = 'partial-share-unsupported',
    /** `colorScope = view`：颜色按视图独立，无法共享场景目标。 */
    COLOR_SCOPE_VIEW = 'color-scope-view',
}

/** 颜色清屏意图（最终 `loadOp` 仍由 `ClearPass` 解析）。 */
export enum CLEAR_INTENT {
    /** 组内第一个参与者负责清屏。 */
    GROUP_FIRST = 'group-first',
    /** 组内后续参与者必须加载。 */
    GROUP_LOAD = 'group-load',
    /** 自己负责（私有 HDR / 用户 RT）。 */
    SELF = 'self',
}

/**
 * 颜色作用域（契约 C6 / Phase 5）。
 *
 * 说明共享模式下只能有一套 `exposure / toneMapping / dither / hdrFormat / outputColorSpace`，
 * 因此共享成立时等价于「组级颜色」，否则为「视图级颜色」。
 */
export enum COLOR_SCOPE {
    /** 自动：共享时组级，否则视图级。 */
    AUTO = 'auto',
    /** 组级：要求所有 Canvas 输出视口输出参数一致；不一致则退出共享。 */
    GROUP = 'group',
    /** 视图级：每个视口按自身配置输出 → 无法共享场景目标。 */
    VIEW = 'view',
}

/**
 * 后处理作用域（契约 C7 / Phase 5）。
 *
 * 首期只实现 `NONE` 与 `VIEW`；`GROUP` 为后续（组级后处理链）预留。
 */
export enum POST_SCOPE {
    /** 无后处理。 */
    NONE = 'none',
    /** 后处理只作用于该视口（当前唯一可用的后处理形式）。 */
    VIEW = 'view',
    /** 后处理作用于整个共享组（预留，尚未实现）。 */
    GROUP = 'group',
}

/** 当前实现支持的后处理作用域。 */
export const SUPPORTED_POST_SCOPES: readonly POST_SCOPE[] = Object.freeze([
    POST_SCOPE.NONE,
    POST_SCOPE.VIEW,
]);

/** 该后处理作用域当前是否已实现。 */
export function isSupportedPostScope(scope: POST_SCOPE): boolean {
    return SUPPORTED_POST_SCOPES.includes(scope);
}

/**
 * 组级清屏所有权（契约 C3 / Phase 4）。
 *
 * 只描述**谁负责清**，不描述具体 `loadOp`：
 * 具体值仍由 `ClearPass` 结合配置与清屏令牌解析。
 */
export interface MultiviewClearPolicy {
    /** 共享场景颜色目标：由该视口负责清屏；`null` 表示不共享。 */
    sceneColorOwnerId: string | null;
    /** Canvas 颜色：由该视口负责清屏（直接写 Canvas 的首个视口）。 */
    canvasColorOwnerId: string | null;
    /** 共享颜色与深度是否一起由组管理。 */
    sharedDepth: boolean;
}

/**
 * 共享判定需要一致的输出参数，顺序即「首个不匹配字段」的报告顺序。
 * 必须与 `Engine._sameSharedOutputConfig()` 保持一致。
 */
export const SHARED_OUTPUT_CONFIG_FIELDS = [
    'mode',
    'workingColorSpace',
    'outputColorSpace',
    'hdrFormat',
    'toneMapping',
    'exposure',
    'dither',
] as const;

export type SharedOutputConfigField = typeof SHARED_OUTPUT_CONFIG_FIELDS[number];

/** 计划器输入：一个 RenderView 的最小描述。 */
export interface RenderViewDescriptor {
    id: string;
    name: string;
    index: number;
    enabled: boolean;
    /**
     * 已解析的颜色配置（Engine 默认 + 视口覆盖 + HDR 回退）。
     * 必须传入**已回退**的配置：设备不支持 HDR 时不应再传 `HDR`。
     */
    colorManagement: ResolvedColorManagementConfig;
    hasRenderTarget: boolean;
    hasOutputTarget: boolean;
    hasPostProcess: boolean;
    /** `renderTarget` 的颜色空间；无 RT 时忽略。 */
    renderTargetColorSpace?: COLOR_SPACE;
}

/** 计划器输入。 */
export interface MultiviewPlanInput {
    views: RenderViewDescriptor[];
    /** 设备是否支持 HDR 场景目标。 */
    hdrSupported: boolean;
    /** Canvas 像素宽（共享目标尺寸）。 */
    pixelWidth: number;
    /** Canvas 像素高（共享目标尺寸）。 */
    pixelHeight: number;
    /** 组级资源策略；默认 `AUTO`。 */
    resourceMode?: MULTIVIEW_RESOURCE_MODE;
    /**
     * 组级颜色共享意图；默认 `true`。
     * 首期只支持与 `sharedDepth` 同时为 `true`；否则给出
     * `PARTIAL_SHARE_UNSUPPORTED` 并回退全私有。
     */
    sharedColor?: boolean;
    /** 组级深度共享意图；默认 `true`。语义同 `sharedColor`。 */
    sharedDepth?: boolean;
    /**
     * 颜色作用域策略；默认 `auto`。
     *
     * - `auto`：共享时组级，否则视图级；
     * - `group`：要求组级统一（不一致则退出共享并给出结构化原因）；
     * - `view`：颜色按视图独立 → 直接不共享（原因 `color-scope-view`）。
     */
    colorScope?: COLOR_SCOPE;
}

/** 单个视口的计划结果。 */
export interface RenderViewPlan {
    viewId: string;
    name: string;
    index: number;
    enabled: boolean;
    /** 是否输出到 Canvas（等价于 `Viewport.canvasOutputMode !== null`）。 */
    canvasOutput: boolean;
    sceneTarget: SCENE_TARGET_KIND;
    presentTarget: PRESENT_TARGET_KIND;
    /** 是否使用 Canvas 级共享场景目标。 */
    shared: boolean;
    /** 是否为最终 OutputPass 的所有者（过渡实现）。 */
    presentOwner: boolean;
    /** 材质是否直接编码最终输出（`Viewport.materialEncodesOutput`）。 */
    materialEncodesOutput: boolean;
    /** 是否需要 `OutputPass` 输出。 */
    needsOutputPass: boolean;
    /** 颜色清屏意图。 */
    clearIntent: CLEAR_INTENT;
    /** 深度是否与组共享。 */
    depthShared: boolean;
    /** 后处理作用域（当前只有 NONE / VIEW）。 */
    postScope: POST_SCOPE;
}

/** 单个阻塞项。 */
export interface ShareBlocker {
    viewId: string;
    reason: SHARE_FALLBACK_REASON;
    /** `OUTPUT_CONFIG_MISMATCH` 时指出具体字段。 */
    field?: SharedOutputConfigField;
}

/** 输出参数不一致的结构化明细（契约 C6）。 */
export interface OutputConfigMismatch {
    viewId: string;
    field: SharedOutputConfigField;
    /** 参考视口（组内首个）的值。 */
    expected: string | number | boolean;
    /** 该视口的实际值。 */
    actual: string | number | boolean;
}

/** 共享判定的逐项结果（诊断）。 */
export interface MultiviewChecks {
    /** Canvas 输出视口数量。 */
    canvasViewCount: number;
    hdrSupported: boolean;
    /** 所有 Canvas 输出视口都满足共享条件。 */
    allViewsCanShare: boolean;
    /** 所有 Canvas 输出视口的输出参数一致。 */
    outputConfigConsistent: boolean;
    /** Canvas 尺寸有效。 */
    targetSizeValid: boolean;
    /** 阻塞共享的视口与原因（空数组表示无阻塞）。 */
    blockers: ShareBlocker[];
    /** 是否显式请求了共享（`resourceMode === SHARED`）。 */
    policyRequestedShared: boolean;
    /** 是否请求了颜色/深度分离的部分共享（首期不支持）。 */
    partialShareRequested: boolean;
    /** 输出参数不一致的结构化明细（空表示全部一致）。 */
    outputConfigMismatches: OutputConfigMismatch[];
}

/** 组级计划。 */
export interface MultiviewPlan {
    resourceMode: MULTIVIEW_RESOURCE_MODE;
    /** 请求的颜色共享意图（默认 true）。 */
    sharedColor: boolean;
    /** 请求的深度共享意图（默认 true）。 */
    sharedDepth: boolean;
    /** 请求的颜色作用域。 */
    requestedColorScope: COLOR_SCOPE;
    /** 实际生效的颜色作用域：共享 → GROUP，否则 VIEW。 */
    colorScope: COLOR_SCOPE;
    /** 是否启用共享 HDR 场景目标。 */
    shared: boolean;
    /** 未共享的原因；已共享时为 `NONE`。 */
    fallbackReason: SHARE_FALLBACK_REASON;
    /** 共享参与者（视口 id，按 index 排序）。 */
    participantIds: string[];
    /**
     * 承担最终输出的视口（提供 exposure/tonemap/目标等参数）。
     *
     * Phase 2 起为**组内第一个参与者**，与提交顺序解耦；
     * 实际执行时机由 `presentAfterViewportId` 决定，由组级 Presenter 统一执行。
     */
    presentOwnerId: string | null;
    /**
     * 组级输出的执行时机：该视口提交之后执行一次。
     *
     * 为组内**最后一个参与者**，保证与前序绘制顺序一致。
     */
    presentAfterViewportId: string | null;
    /** 共享目标宽度；未共享时为 0。 */
    targetWidth: number;
    /** 共享目标高度；未共享时为 0。 */
    targetHeight: number;
    /** 共享目标格式；未共享时仍保留请求格式，便于排查。 */
    hdrFormat: string;
    /** 组级清屏所有权（Phase 4）。 */
    clearPolicy: MultiviewClearPolicy;
    checks: MultiviewChecks;
    views: RenderViewPlan[];
}

/**
 * 该视口是否输出到 Canvas。
 * 必须与 `Viewport.canvasOutputMode` 的判定一致。
 */
export function isCanvasOutputView(view: RenderViewDescriptor): boolean {
    if (view.hasOutputTarget) return false;
    if (view.hasRenderTarget && !view.hasPostProcess) return false;
    return true;
}

/**
 * 该视口是否**有能力**参与共享 HDR 场景目标。
 * 必须与 `Viewport.canUseSharedHdrSceneTarget` 的判定一致。
 */
export function canViewShareHdrSceneTarget(view: RenderViewDescriptor): boolean {
    return view.colorManagement.mode === COLOR_PIPELINE_MODE.HDR
        && !view.hasRenderTarget
        && !view.hasOutputTarget
        && !view.hasPostProcess;
}

/** 该视口无法共享的**首个**原因；可共享时返回 `null`。 */
export function viewShareBlockReason(view: RenderViewDescriptor): SHARE_FALLBACK_REASON | null {
    if (view.colorManagement.mode !== COLOR_PIPELINE_MODE.HDR) {
        return SHARE_FALLBACK_REASON.VIEW_NOT_HDR;
    }
    if (view.hasRenderTarget) return SHARE_FALLBACK_REASON.VIEW_HAS_RENDER_TARGET;
    if (view.hasOutputTarget) return SHARE_FALLBACK_REASON.VIEW_HAS_OUTPUT_TARGET;
    if (view.hasPostProcess) return SHARE_FALLBACK_REASON.VIEW_HAS_POST_PROCESS;
    return null;
}

/** 首个不一致的输出参数；全部一致时返回 `null`。 */
export function firstMismatchedOutputField(
    a: ResolvedColorManagementConfig,
    b: ResolvedColorManagementConfig,
): SharedOutputConfigField | null {
    for (const field of SHARED_OUTPUT_CONFIG_FIELDS) {
        if (a[field] !== b[field]) return field;
    }
    return null;
}

/**
 * 生成计划输入摘要（Multiview Phase 7 脏检查）。
 *
 * 用途：避免每帧重算 `computeMultiviewPlan()` 与重复同步共享目标。
 * 约定：**相同输入必然得到相同摘要**，但摘要相同不代表一定是同一批对象，
 * 因此只在「调用方保证输入来源未变」时用于跳过重算。
 *
 * 覆盖的字段即全部决策输入：
 * 视口（id/enabled/RT/outputTarget/后处理/7 个输出参数/RT 颜色空间）、
 * HDR 能力、Canvas 尺寸、资源策略、颜色作用域。
 */
export function buildMultiviewPlanKey(input: MultiviewPlanInput): string {
    const parts: string[] = [
        input.hdrSupported ? '1' : '0',
        `${input.pixelWidth}x${input.pixelHeight}`,
        input.resourceMode ?? MULTIVIEW_RESOURCE_MODE.AUTO,
        input.sharedColor === false ? '0' : '1',
        input.sharedDepth === false ? '0' : '1',
        input.colorScope ?? COLOR_SCOPE.AUTO,
    ];
    for (const view of input.views) {
        const cm = view.colorManagement;
        parts.push(
            view.id,
            view.enabled ? '1' : '0',
            view.hasRenderTarget ? '1' : '0',
            view.hasOutputTarget ? '1' : '0',
            view.hasPostProcess ? '1' : '0',
            view.renderTargetColorSpace ?? '',
            cm.mode,
            cm.workingColorSpace,
            cm.outputColorSpace,
            cm.hdrFormat,
            String(cm.toneMapping),
            String(cm.exposure),
            cm.dither ? '1' : '0',
        );
    }
    return parts.join('|');
}

/** 计算组级计划。纯函数：相同输入必然得到相同输出。 */
export function computeMultiviewPlan(input: MultiviewPlanInput): MultiviewPlan {
    const resourceMode = input.resourceMode ?? MULTIVIEW_RESOURCE_MODE.AUTO;
    const sharedColor = input.sharedColor ?? true;
    const sharedDepth = input.sharedDepth ?? true;
    const requestedColorScope = input.colorScope ?? COLOR_SCOPE.AUTO;
    const policyRequestedShared = resourceMode === MULTIVIEW_RESOURCE_MODE.SHARED;
    // 首期只支持「颜色 + 深度同时共享」；任一为 false 视为部分共享请求。
    const partialShareRequested = !sharedColor || !sharedDepth;
    const canvasViews = input.views.filter(view => view.enabled && isCanvasOutputView(view));
    const blockers: ShareBlocker[] = [];
    const outputConfigMismatches: OutputConfigMismatch[] = [];

    let shared = false;
    let fallbackReason = SHARE_FALLBACK_REASON.NONE;
    let allViewsCanShare = false;
    let outputConfigConsistent = false;
    const targetSizeValid = input.pixelWidth > 0 && input.pixelHeight > 0;

    if (resourceMode === MULTIVIEW_RESOURCE_MODE.PRIVATE) {
        fallbackReason = SHARE_FALLBACK_REASON.POLICY_PRIVATE;
    } else if (canvasViews.length < 2) {
        fallbackReason = SHARE_FALLBACK_REASON.TOO_FEW_CANVAS_VIEWPORTS;
    } else if (requestedColorScope === COLOR_SCOPE.VIEW) {
        // 视图级颜色 = 每个视口一套输出参数 → 与「共享一张场景目标」互斥。
        fallbackReason = SHARE_FALLBACK_REASON.COLOR_SCOPE_VIEW;
    } else if (partialShareRequested) {
        // 颜色/深度分离的共享组合需要相机栈与资源组合，首期不实现。
        fallbackReason = SHARE_FALLBACK_REASON.PARTIAL_SHARE_UNSUPPORTED;
    } else {
        for (const view of canvasViews) {
            const reason = viewShareBlockReason(view);
            if (reason !== null) blockers.push({ viewId: view.id, reason });
        }
        allViewsCanShare = blockers.length === 0;

        if (!allViewsCanShare) {
            fallbackReason = blockers[0].reason;
        } else {
            const reference = canvasViews[0];
            for (let i = 1; i < canvasViews.length; i++) {
                const view = canvasViews[i];
                const field = firstMismatchedOutputField(reference.colorManagement, view.colorManagement);
                if (field !== null) {
                    blockers.push({
                        viewId: view.id,
                        reason: SHARE_FALLBACK_REASON.OUTPUT_CONFIG_MISMATCH,
                        field,
                    });
                    outputConfigMismatches.push({
                        viewId: view.id,
                        field,
                        expected: reference.colorManagement[field],
                        actual: view.colorManagement[field],
                    });
                }
            }
            outputConfigConsistent = blockers.length === 0;

            if (!outputConfigConsistent) {
                fallbackReason = SHARE_FALLBACK_REASON.OUTPUT_CONFIG_MISMATCH;
            } else if (!input.hdrSupported) {
                fallbackReason = SHARE_FALLBACK_REASON.HDR_UNSUPPORTED;
            } else if (!targetSizeValid) {
                fallbackReason = SHARE_FALLBACK_REASON.EMPTY_SIZE;
            } else {
                shared = true;
            }
        }
    }

    const participantIds = shared ? canvasViews.map(view => view.id) : [];
    // Phase 2：承担输出参数的视口是组内第一个参与者（组领导），
    // 与“谁最后提交”解耦；执行时机另由 presentAfterViewportId 指定。
    const presentOwnerId = shared ? participantIds[0] : null;
    const presentAfterViewportId = shared ? participantIds[participantIds.length - 1] : null;
    const hdrFormat = (canvasViews[0] ?? input.views[0])?.colorManagement.hdrFormat
        ?? 'rgba16float';

    const context: ViewPlanContext = {
        shared,
        presentOwnerId,
        hdrSupported: input.hdrSupported,
        firstParticipantId: participantIds.length > 0 ? participantIds[0] : null,
        firstCanvasViewId: canvasViews.length > 0 ? canvasViews[0].id : null,
    };

    return {
        resourceMode,
        sharedColor,
        sharedDepth,
        requestedColorScope,
        // 实际作用域：只有共享成立时才是组级颜色
        colorScope: shared ? COLOR_SCOPE.GROUP : COLOR_SCOPE.VIEW,
        shared,
        fallbackReason,
        participantIds,
        presentOwnerId,
        presentAfterViewportId,
        targetWidth: shared ? input.pixelWidth : 0,
        targetHeight: shared ? input.pixelHeight : 0,
        hdrFormat,
        clearPolicy: {
            // 共享场景颜色：组内第一个参与者负责清屏
            sceneColorOwnerId: shared ? participantIds[0] : null,
            // Canvas 颜色：
            // - 共享模式下由组级 Presenter 清屏（其参数视口即 presentOwnerId）；
            // - 否则由第一个直接写 Canvas 的视口（ClearPass 或自身 OutputPass）清屏。
            canvasColorOwnerId: shared ? presentOwnerId : (canvasViews[0]?.id ?? null),
            sharedDepth: shared,
        },
        checks: {
            canvasViewCount: canvasViews.length,
            hdrSupported: input.hdrSupported,
            allViewsCanShare,
            outputConfigConsistent,
            targetSizeValid,
            blockers,
            policyRequestedShared,
            partialShareRequested,
            outputConfigMismatches,
        },
        views: input.views.map(view => buildViewPlan(view, context)),
    };
}

interface ViewPlanContext {
    shared: boolean;
    presentOwnerId: string | null;
    hdrSupported: boolean;
    firstParticipantId: string | null;
    firstCanvasViewId: string | null;
}

function buildViewPlan(view: RenderViewDescriptor, context: ViewPlanContext): RenderViewPlan {
    const canvasOutput = isCanvasOutputView(view);
    const isParticipant = context.shared && canvasOutput;
    const hdrActive = view.colorManagement.mode === COLOR_PIPELINE_MODE.HDR
        && context.hdrSupported;

    // 场景目标：与 `Viewport.colorTarget` 的优先级一致
    // （共享 HDR > 私有 HDR > 用户 RT > Canvas）。
    let sceneTarget: SCENE_TARGET_KIND;
    if (isParticipant) {
        sceneTarget = SCENE_TARGET_KIND.SHARED_HDR;
    } else if (hdrActive) {
        // HDR 且不共享：即使有 renderTarget，也会先渲染到私有 HDR 目标。
        sceneTarget = SCENE_TARGET_KIND.PRIVATE_HDR;
    } else if (view.hasRenderTarget) {
        sceneTarget = SCENE_TARGET_KIND.USER_RENDER_TARGET;
    } else {
        sceneTarget = SCENE_TARGET_KIND.CANVAS;
    }

    // 材质是否直接编码：与 `Viewport.materialEncodesOutput` 一致。
    let materialEncodesOutput: boolean;
    if (view.colorManagement.mode === COLOR_PIPELINE_MODE.HDR) {
        materialEncodesOutput = false;
    } else if (view.hasPostProcess) {
        materialEncodesOutput = false;
    } else if (view.hasRenderTarget) {
        const colorSpace = view.renderTargetColorSpace ?? COLOR_SPACE.SRGB;
        materialEncodesOutput = colorSpace === COLOR_SPACE.SRGB;
    } else {
        materialEncodesOutput = true;
    }

    // 是否需要 OutputPass：与 `OutputPass.render` 的早退条件一致。
    const presentOwner = context.shared && view.id === context.presentOwnerId;
    let needsOutputPass: boolean;
    if (isParticipant && !presentOwner) {
        // 共享目标的非所有者不输出，等待所有者统一输出。
        needsOutputPass = false;
    } else if (view.hasPostProcess) {
        needsOutputPass = true;
    } else if (sceneTarget === SCENE_TARGET_KIND.SHARED_HDR
        || sceneTarget === SCENE_TARGET_KIND.PRIVATE_HDR) {
        needsOutputPass = true;
    } else {
        // LDR 直写 Canvas / 用户 RT 且无后处理：没有可采样的场景目标。
        needsOutputPass = false;
    }

    // 最终输出目标：与 `OutputPass` 的 destTarget 选择一致。
    let presentTarget: PRESENT_TARGET_KIND;
    if (!needsOutputPass) {
        presentTarget = PRESENT_TARGET_KIND.NONE;
    } else if (view.hasOutputTarget) {
        presentTarget = PRESENT_TARGET_KIND.OUTPUT_TARGET;
    } else if (view.hasPostProcess) {
        presentTarget = PRESENT_TARGET_KIND.CANVAS;
    } else if (view.hasRenderTarget) {
        presentTarget = PRESENT_TARGET_KIND.RENDER_TARGET;
    } else {
        presentTarget = PRESENT_TARGET_KIND.CANVAS;
    }

    // 清屏意图：与 `ClearPass` 的清屏令牌行为一致。
    let clearIntent: CLEAR_INTENT;
    if (isParticipant) {
        clearIntent = view.id === context.firstParticipantId
            ? CLEAR_INTENT.GROUP_FIRST
            : CLEAR_INTENT.GROUP_LOAD;
    } else if (sceneTarget === SCENE_TARGET_KIND.CANVAS) {
        clearIntent = view.id === context.firstCanvasViewId
            ? CLEAR_INTENT.GROUP_FIRST
            : CLEAR_INTENT.GROUP_LOAD;
    } else {
        clearIntent = CLEAR_INTENT.SELF;
    }

    return {
        viewId: view.id,
        name: view.name,
        index: view.index,
        enabled: view.enabled,
        canvasOutput,
        sceneTarget,
        presentTarget,
        shared: isParticipant,
        presentOwner,
        materialEncodesOutput,
        needsOutputPass,
        clearIntent,
        // 共享 HDR 目标含共享深度；直写 Canvas 时深度来自 Canvas 附件。
        depthShared: isParticipant || sceneTarget === SCENE_TARGET_KIND.CANVAS,
        // Phase 5：后处理作用域（当前只有 NONE / VIEW）
        postScope: view.hasPostProcess ? POST_SCOPE.VIEW : POST_SCOPE.NONE,
    };
}


