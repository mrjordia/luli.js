import { RenderableGeometry } from '../geometry/renderable-geometry';
import { PointsMaterial, PointsMaterialConfig } from '../material/points-material';
import { ShaderManager } from '../shader/shader-manager';
import { PARTICLE_ATTRIBUTE_LOCATION, PARTICLE_SHADER_KEYS } from './particle-buffer';
import type { MaterialShaderContext } from '../material/material-shader-context';
import { COLOR_SPACE } from '../color/color-space';

/** 粒子材质配置。 */
export interface ParticleMaterialConfig extends PointsMaterialConfig {
    /** 是否启用逐粒子旋转（决定 USE_ROTATION，并进入管线特征签名） */
    rotationEnabled?: boolean;
    /** 粒子位置是否已是世界空间（决定 USE_WORLD_SPACE，并进入管线特征签名） */
    worldSpace?: boolean;
}

/**
 * 粒子材质（P2）：使用专用 `particle/vertex|fragment` 着色器。
 *
 * 与 PointsMaterial 的关系：复用其 UBO / 采样器 / 贴图绑定与 `pointSize` / `sizeMode`，
 * 仅把着色器入口换成 `particle/*`，并新增两个编译开关：
 *  - `USE_ROTATION`：读取 `instanceMisc.x` 旋转 billboard；
 *  - `USE_WORLD_SPACE`：跳过 `transform.world`（位置已在世界空间）。
 *
 * 默认 `transparent = true`，粒子进入透明队列。
 */
export class ParticleMaterial extends PointsMaterial {

    protected _rotationEnabled: boolean;
    protected _worldSpace: boolean;

    constructor(config: Partial<ParticleMaterialConfig> = {}) {
        super({ ...config, transparent: config.transparent ?? true });
        this._rotationEnabled = config.rotationEnabled ?? false;
        this._worldSpace = config.worldSpace ?? false;
    }

    public get rotationEnabled(): boolean {
        return this._rotationEnabled;
    }

    public set rotationEnabled(value: boolean) {
        if (this._rotationEnabled === value) return;
        this._rotationEnabled = value;
        this.invalidateFeatureKey();
    }

    public get worldSpace(): boolean {
        return this._worldSpace;
    }

    public set worldSpace(value: boolean) {
        if (this._worldSpace === value) return;
        this._worldSpace = value;
        this.invalidateFeatureKey();
    }

    protected computeFeatureKey(): string {
        return `${super.computeFeatureKey()}:rot:${this._rotationEnabled ? 1 : 0}:world:${this._worldSpace ? 1 : 0}`;
    }

    public getShaderCode(_geometry: RenderableGeometry, context?: MaterialShaderContext): string {
        this._shaderPublic.set(PARTICLE_SHADER_KEYS.UV, PARTICLE_ATTRIBUTE_LOCATION.QUAD_UV);
        this._shaderPublic.set(PARTICLE_SHADER_KEYS.INSTANCE_POSITION, PARTICLE_ATTRIBUTE_LOCATION.INSTANCE_POSITION);
        this._shaderPublic.set(PARTICLE_SHADER_KEYS.INSTANCE_COLOR, PARTICLE_ATTRIBUTE_LOCATION.INSTANCE_COLOR);
        this._shaderPublic.set(PARTICLE_SHADER_KEYS.INSTANCE_SIZE, PARTICLE_ATTRIBUTE_LOCATION.INSTANCE_SIZE);
        this._shaderPublic.set(PARTICLE_SHADER_KEYS.INSTANCE_UV, PARTICLE_ATTRIBUTE_LOCATION.INSTANCE_UV);
        this._shaderPublic.set(PARTICLE_SHADER_KEYS.INSTANCE_MISC, PARTICLE_ATTRIBUTE_LOCATION.INSTANCE_MISC);
        this._shaderPublic.set(
            PointsMaterial.BINDING_TEXTURE_ALBEDO_KEY,
            PointsMaterial.BINDING_TEXTURE_ALBEDO
        );

        const def: string[] = [];
        if (this.fogEnabled) def.push('USE_FOG');
        if (this._rotationEnabled) def.push('USE_ROTATION');
        if (this._worldSpace) def.push('USE_WORLD_SPACE');
        this.collectAlbedoSrgbDefines(def, context, this.pointTexture?.colorSpace ?? null, true);
        this.collectInstanceColorSrgbDefines(def, context, true, COLOR_SPACE.SRGB);
        this.collectOutputDefines(def, context);
        return ShaderManager.get(['particle/vertex', 'particle/fragment'], def, this._shaderPublic);
    }
}

