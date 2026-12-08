import { AbstractGeometry, AbstractGeometryConfig } from "./abstract-geometry";
import { Geometry } from "../math/geometry";
import { VERTEX_FORMAT, VERTEX_STEP_MODE } from "../constant";
import { COLOR_SPACE } from '../color/color-space';

/**
 * 点几何体配置。
 * @group 几何
 */
export interface BasePointGeometryConfig extends AbstractGeometryConfig {
    positions: Float32Array;
    colors: Float32Array;
    /** 顶点颜色输入空间；默认 SRGB。 */
    colorsColorSpace?: COLOR_SPACE;
}

/**
 * 点几何体（点列表）。
 * @group 几何
 */
export class BasePointsGeometry extends AbstractGeometry {
    public static readonly COLOR_LOCATION = 1;
    public static readonly COLOR_LOCATION_KEY = 'colorLocation';

    protected _colors?: Float32Array;

    public get colorsColorSpace(): COLOR_SPACE {
        return (this._config as BasePointGeometryConfig).colorsColorSpace ?? COLOR_SPACE.SRGB;
    }

    constructor(config: Partial<BasePointGeometryConfig>) {
        super(config);
    }

    protected generateData(): void {
        const cfg = this._config as BasePointGeometryConfig;
        this._positions = cfg.positions;
        const vertexCount = this.vertexCount;

        if (cfg.colors) {
            this._colors = cfg.colors;
        } else {
            this._colors = new Float32Array(vertexCount * 4);
            for (let i = 0; i < vertexCount; i++) {
                const o = i * 4;
                this._colors[o] = 1;
                this._colors[o + 1] = 1;
                this._colors[o + 2] = 1;
                this._colors[o + 3] = 1;
            }
        }
    }

    protected updateSize(): void {
        if (!this._positions) return;
        Geometry.computeAabbFromPositions(this._positions, this.aabb);
        this.computeBoundingSphere();
    }

    protected computeBoundingSphere(): void {
        Geometry.computeBoundingSphereFromPositions(this._positions, this.boundingSphere);
    }

    public initWebGPUBuffers(): void {
        if (this.initialized) return;
        super.initWebGPUBuffers();

        if (this._colors) {
            this._vertexInputBundle.addEntry({
                stepMode: VERTEX_STEP_MODE.VERTEX,
                arrayStride: 16,
                attributes: [
                    { shaderLocation: BasePointsGeometry.COLOR_LOCATION, offset: 0, format: VERTEX_FORMAT.FLOAT32X4 }
                ]
            }, this._colors, GPUBufferUsage.VERTEX);
        }
    }

    public updatePositions(data: Float32Array): void {
        this._positions = data;
        this._vertexInputBundle.update(0, data);
        this.computeBoundingSphere();
    }

    public updateColors(data: Float32Array): void {
        if (!this._colors) return;
        this._colors = data;
        this._vertexInputBundle.update(1, data);
    }

    public destroy(): void {
        super.destroy();
        this._colors = undefined;
    }
}