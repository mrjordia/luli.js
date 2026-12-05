import { Viewport } from '../viewport';
import { Renderer } from '../renderer';
import { PASS_PRIORITY } from '../../constant';
import { UUIDGenerator } from '../../util/uuid';

export abstract class RenderPass {
  public readonly id = UUIDGenerator.generate();
  public abstract readonly name: string;
  public abstract readonly priority: PASS_PRIORITY;

  public enabled: boolean = true;

  public prepare(renderer: Renderer, viewport?: Viewport): void { }

  public abstract render(renderer: Renderer, viewport: Viewport): void;

  public destroy(): void { }
}