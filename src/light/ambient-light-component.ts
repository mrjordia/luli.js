import { LIGHT_TYPE } from '../constant';
import { AbstractLightComponent } from './abstract-light-component';

/**
 * 环境光组件：无位置 / 方向的全局常亮光。
 *
 * @remarks
 * 始终不投射阴影（`castShadow` 恒为 `false`）。
 * @group 灯光
 */
export class AmbientLightComponent extends AbstractLightComponent {
    public lightType: LIGHT_TYPE = LIGHT_TYPE.AMBIENT;

    public get castShadow(): boolean {
        return false;
    }

    /** 写入环境光数据（颜色 + 强度 + 位置，无方向）。 */
    public getLightData(out: Float32Array, offset: number, linearizeColor = false): void {
        this.writeColor(out, offset, linearizeColor);
        out[offset + 3] = this.intensity;

        const pos = this.entity!.transformComponent.position;
        out[offset + 4] = pos.x;
        out[offset + 5] = pos.y;
        out[offset + 6] = pos.z;
        out[offset + 7] = 1.0;

        out[offset + 12] = this.lightType;
        out[offset + 13] = 0;
        out[offset + 14] = 0;
        out[offset + 15] = 0;
    }

}