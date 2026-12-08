import { Renderer } from "../renderer";
import { Viewport } from "../viewport";
import { PASS_NAME, PASS_PRIORITY } from "../../constant";
import { RenderPass } from "./render-pass";
import { RenderSystem } from "../system/render-system";

/**
 * 几何 Pass：遍历场景实体、收集绘制命令并提交不透明 / 透明几何。
 *
 * @remarks
 * 内部委托 {@link RenderSystem} 完成命令收集与排序（按材质 / 排序键），位于阴影 / 天空盒之后。
 * @group 渲染管
 */
export class GeometryPass extends RenderPass {
    public readonly name = PASS_NAME.GEOMETRY;
    public readonly priority = PASS_PRIORITY.GEOMETRY;

    private _renderSystem: RenderSystem;

    constructor(renderSystem: RenderSystem) {
        super();
        this._renderSystem = renderSystem;
    }

    public render(renderer: Renderer, viewport: Viewport): void {
        const rootEntities = viewport.scene.rootEntities;
        if (rootEntities.length === 0) return;
        this._renderSystem.collectDrawCommands(renderer, rootEntities, viewport);
    }

    public destroy(): void {
        this._renderSystem.destroy();
    }
}