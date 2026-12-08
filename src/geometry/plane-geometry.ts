import * as Algebra from "../math/algebra";
import { EPSILON } from "../math/algebra";
import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";

/**
 * 平面几何体配置。
 * @group 几何
 */
export interface PlaneGeometryConfig extends AbstractMeshGeometryConfig {
    width: number;
    height: number;
    widthSegments: number;
    heightSegments: number;
}

/**
 * 平面（Plane）几何体。
 * @group 几何
 */
export class PlaneGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<PlaneGeometryConfig> = {}) {
        super({
            width: 1.0,
            height: 1.0,
            widthSegments: 1,
            heightSegments: 1,
            ...config
        } as AbstractMeshGeometryConfig);
    }

    protected updateSize(): void {
        const cnf = this.config as PlaneGeometryConfig;
        const hw = cnf.width * 0.5;
        const hh = cnf.height * 0.5;
        Algebra.Set6(this.aabb, -hw, -hh, -EPSILON, hw, hh, EPSILON);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, Math.sqrt(hw * hw + hh * hh));
    }

    protected generateMeshData(): void {
        const cnf = this.config as PlaneGeometryConfig;
        const halfWidth = cnf.width * 0.5;
        const halfHeight = cnf.height * 0.5;
        const ws = cnf.widthSegments;
        const hs = cnf.heightSegments;
        const segmentWidth = cnf.width / ws;
        const segmentHeight = cnf.height / hs;

        const positionArray: number[] = [];
        const uvArray: number[] = [];
        const normalArray: number[] = [];
        const indexArray: number[] = [];

        for (let y = 0; y <= hs; y++) {
            for (let x = 0; x <= ws; x++) {
                const px = (x * segmentWidth) - halfWidth;
                const py = -((y * segmentHeight) - halfHeight);
                positionArray.push(px, py, 0.0);

                const u = x / ws;
                const v = y / hs;
                uvArray.push(u, v);

                normalArray.push(0.0, 0.0, 1.0);
            }
        }

        let index = 0;
        for (let y = 0; y < hs; y++) {
            for (let x = 0; x < ws; x++) {

                const a = (y * (ws + 1)) + x;
                const b = a + ws + 1;
                const c = b + 1;
                const d = a + 1;

                indexArray.push(a, b, c);
                indexArray.push(a, c, d);

                index += 6;
            }
        }

        this._positions = new Float32Array(positionArray);
        this._uvs = new Float32Array(uvArray);
        this._normals = new Float32Array(normalArray);
        this._indices = this.vertexCount > 65535 ? new Uint32Array(indexArray) : new Uint16Array(indexArray);

    }

}