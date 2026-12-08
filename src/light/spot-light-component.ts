import { LIGHT_TYPE } from '../constant';
import { AbstractLightComponent, AbstractLightComponentConfig } from './abstract-light-component';
import { Vector3 } from '../math/vector3';

const WARN_PREFIX = '[SpotLightComponent]';

/**
 * 聚光灯配置。
 * @group 灯光
 */
export interface SpotLightComponentConfig extends AbstractLightComponentConfig {
    /** 光照范围（与点光一致，世界单位） */
    range: number;
    /** 内锥半角（弧度，0 < inner < outer） */
    innerAngle: number;
    /** 外锥半角（弧度，inner < outer ≤ π/2） */
    outerAngle: number;
}

/**
 * 聚光灯（ADR-0004 §5.5）。
 *
 * 数据布局复用 `LightIn` 的前 23 个 float（`light-in.wgsl` 顶部有完整偏移表）：
 *  - `dirOrPosAndW` 存**世界位置**；
 *  - `spotDirAndCos` 存**世界方向 xyz + 内锥 cos**；
 *  - `spotOuterCos` 存外锥 cos。
 *
 * 方向取实体世界矩阵的 **-Z 轴**（与相机 forward 约定一致），
 * 因此旋转实体即可改变照射方向，无需额外配置项。
 *
 * **v1 不支持聚光阴影**：`castShadow` 恒为 `false`，构造时传 `true` 会告警
 * （不能静默 —— 否则会变成"看起来支持但不生效"）。
 * @group 灯光
 */
export class SpotLightComponent extends AbstractLightComponent {
    public lightType: LIGHT_TYPE = LIGHT_TYPE.SPOT;

    private readonly _direction = new Vector3(0, -1, 0);

    constructor(config: Partial<SpotLightComponentConfig> = {}) {
        super({
            range: 12,
            innerAngle: Math.PI / 8,
            outerAngle: Math.PI / 4,
            ...config,
        } as SpotLightComponentConfig);
        this._intensityInternal = this._config.intensity * 3.14159;

        if (config.castShadow) {
            console.warn(`${WARN_PREFIX} v1 不支持聚光灯阴影，castShadow 已忽略（ADR-0004 §5.5）`);
        }
    }

    /** v1 不支持聚光阴影，恒为 false */
    public get castShadow(): boolean {
        return false;
    }

    /** 光照范围（世界单位） */
    public get range(): number {
        return (this._config as SpotLightComponentConfig).range;
    }

    public set range(range: number) {
        (this._config as SpotLightComponentConfig).range = range;
    }

    /** 内锥半角（弧度） */
    public get innerAngle(): number {
        return (this._config as SpotLightComponentConfig).innerAngle;
    }

    public set innerAngle(angle: number) {
        (this._config as SpotLightComponentConfig).innerAngle = clampAngle(angle, 1e-3);
    }

    /** 外锥半角（弧度） */
    public get outerAngle(): number {
        return (this._config as SpotLightComponentConfig).outerAngle;
    }

    public set outerAngle(angle: number) {
        (this._config as SpotLightComponentConfig).outerAngle = clampAngle(angle, 2e-3);
    }

    public getLightData(out: Float32Array, offset: number, linearizeColor = false): void {
        this.writeColor(out, offset, linearizeColor);
        out[offset + 3] = this._intensityInternal;

        const pos = this.entity!.transformComponent.position;
        out[offset + 4] = pos.x;
        out[offset + 5] = pos.y;
        out[offset + 6] = pos.z;
        out[offset + 7] = 1.0;

        // 保证 inner < outer（否则 smoothstep 的两个边界会反向，锥形衰减失真）
        const inner = Math.min(this.innerAngle, this.outerAngle - 1e-3);
        const outer = Math.max(this.outerAngle, inner + 1e-3);

        const dir = this._resolveDirection(this._direction);
        out[offset + 8] = dir.x;
        out[offset + 9] = dir.y;
        out[offset + 10] = dir.z;
        out[offset + 11] = Math.cos(inner);   // 内锥 cos（较大）

        out[offset + 12] = this.lightType;
        out[offset + 13] = this.range;
        out[offset + 14] = 0;
        out[offset + 15] = this.enabled ? 1 : 0;

        out[offset + 22] = Math.cos(outer);   // 外锥 cos（较小）
    }

    /**
     * 世界 -Z 方向（实体世界矩阵第三列的负方向）。
     * 退化时回落到"向下"，避免出现零向量导致 shader 里 normalize(NaN)。
     */
    private _resolveDirection(out: Vector3): Vector3 {
        const entity = this.entity;
        if (!entity) {
            out.x = 0; out.y = -1; out.z = 0;
            return out;
        }
        const m = entity.transformComponent.worldMatrix.elements;
        const x = -m[8];
        const y = -m[9];
        const z = -m[10];
        const length = Math.hypot(x, y, z);
        if (length < 1e-6) {
            out.x = 0; out.y = -1; out.z = 0;
            return out;
        }
        out.x = x / length;
        out.y = y / length;
        out.z = z / length;
        return out;
    }
}

/** 角度钳制到 (min, π/2] —— 超过 π/2 的"锥"已无意义（会照到背后） */
function clampAngle(angle: number, min: number): number {
    if (!Number.isFinite(angle)) return min;
    return Math.max(min, Math.min(Math.PI / 2, angle));
}
