import type { Engine } from '../engine';
import type { Viewport } from '../viewport';
import type { Scene } from '../scene';
import type { Renderer } from '../renderer';
import type { RenderCommandQueue } from '../render/render-command-queue';
import type { AbstractCameraComponent } from '../../camera/abstract-camera-component';

/**
 * 钩子执行上下文。
 *
 * @remarks
 * 每次相位派发创建一次，同一相位内的所有钩子共享同一个实例。
 * 上下文及其中的引用只在本次派发内有效——设备丢失会重建引擎与视口，
 * 帧外缓存 {@link HookContext.viewport}、{@link HookContext.renderer} 等引用会失效。
 *
 * 视口相关信息按相位填充：
 *
 * | 字段 | 引擎级相位 | 视口级相位 |
 * | --- | --- | --- |
 * | `viewport` / `scene` | `null` | 当前视口 / 场景 |
 * | `camera` | `null` | 相机组件（缺少时为 `null`） |
 * | `queue` | `null` | 视口命令队列 |
 * | `renderer` / `engine` / `frameId` / `delta` | 始终有效 | 始终有效 |
 * @group 扩展点
 */
export interface HookContext {
    /** 引擎帧号；同一帧内所有视口一致，可用于跨视口去重。 */
    readonly frameId: number;
    /** 帧间隔（秒），为引擎原始值，未经过动画调度器的时间缩放。 */
    readonly delta: number;
    /** 当前引擎实例。 */
    readonly engine: Engine;
    /** 派发该相位的视口；引擎级相位为 `null`。 */
    readonly viewport: Viewport | null;
    /** 视口当前渲染的场景；引擎级相位为 `null`。 */
    readonly scene: Scene | null;
    /** 渲染器。 */
    readonly renderer: Renderer;
    /** 视口相机的相机组件；引擎级相位或相机实体缺少该组件时为 `null`。 */
    readonly camera: AbstractCameraComponent | null;
    /** 视口命令队列；引擎级相位为 `null`。 */
    readonly queue: RenderCommandQueue | null;
}
