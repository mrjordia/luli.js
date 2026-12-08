import { Viewport } from '../viewport';
import { Renderer } from '../renderer';
import { PASS_PRIORITY } from '../../constant';
import { UUIDGenerator } from '../../util/uuid';

/**
 * 渲染 Pass 抽象基类。
 *
 * @remarks
 * Pass 是视口每帧渲染的最小执行单元，按 `priority`（{@link PASS_PRIORITY}）排序执行。
 * 生命周期：`prepare`（准备资源）→ `render`（提交绘制）→ `destroy`（释放资源）。
 * @group 渲染管
 */
export abstract class RenderPass {
  public readonly id = UUIDGenerator.generate();
  public abstract readonly name: string;
  public abstract readonly priority: PASS_PRIORITY;

  public enabled: boolean = true;

  public prepare(renderer: Renderer, viewport?: Viewport): void { }

  public abstract render(renderer: Renderer, viewport: Viewport): void;

  public destroy(): void { }
}