import { SYSTEM_PRIORITY } from '../../constant';

/** 取两个系统优先级之间的整数，保证锚点严格落在两者之间。 */
const between = (lower: number, upper: number): number => Math.floor((lower + upper) / 2);

/**
 * `UPDATE` 相位内与系统优先级同轴的建议锚点。
 *
 * @remarks
 * 取值由 {@link SYSTEM_PRIORITY} 在运行时推导，始终严格落在成对的系统之间；
 * 传入 `HookOptions.order` 可避免直接书写优先级数字，
 * 也不会因为系统优先级的语义调整而失效。
 * @group 扩展点
 */
export const HOOK_ORDER = {
    /** 动画之后、变换之前。 */
    BEFORE_TRANSFORM: between(SYSTEM_PRIORITY.ANIMATION, SYSTEM_PRIORITY.TRANSFORM),
    /** 变换之后、挂点之前。适合物理步进、程序化姿态等需要写回局部变换的逻辑。 */
    AFTER_TRANSFORM: between(SYSTEM_PRIORITY.TRANSFORM, SYSTEM_PRIORITY.ATTACHMENT),
    /** 骨骼挂点之后、相机之前。 */
    AFTER_ATTACHMENT: between(SYSTEM_PRIORITY.ATTACHMENT, SYSTEM_PRIORITY.CAMERA),
    /** 相机之后、灯光之前。适合依赖本帧相机结果、又需要影响灯光选择之前的逻辑。 */
    AFTER_CAMERA: between(SYSTEM_PRIORITY.CAMERA, SYSTEM_PRIORITY.LIGHT),
    /** 灯光之后、粒子之前。 */
    AFTER_LIGHT: between(SYSTEM_PRIORITY.LIGHT, SYSTEM_PRIORITY.PARTICLE),
    /** GPGPU 之后、渲染系统之前。 */
    BEFORE_RENDER_SYSTEM: between(SYSTEM_PRIORITY.GPGPU, SYSTEM_PRIORITY.RENDER),
} as const;
