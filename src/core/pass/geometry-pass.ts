import { Renderer } from "../renderer";
import { Viewport } from "../viewport";
import { PASS_NAME, PASS_PRIORITY } from "../../constant";
import { RenderPass } from "./render-pass";
import { RenderSystem } from "../system/render-system";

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