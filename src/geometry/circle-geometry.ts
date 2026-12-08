import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";
import * as Algebra from "../math/algebra";
import { EPSILON } from "../math/algebra";

/**
 * 圆盘几何体配置。
 * @group 几何
 */
export interface CircleGeometryConfig extends AbstractMeshGeometryConfig {
    radius: number;
    segments: number;
    thetaStart: number;
    thetaLength: number;
}

/**
 * 圆盘（Circle）几何体（平面圆）。
 * @group 几何
 */
export class CircleGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<CircleGeometryConfig> = {}) {
        super({
            radius: 1,
            segments: 32,
            thetaStart: 0,
            thetaLength: Math.PI * 2,
            ...config
        } as CircleGeometryConfig);
    }

    protected updateSize(): void {
        const r = (this.config as CircleGeometryConfig).radius;
        Algebra.Set6(this.aabb, -r, -r, -EPSILON, r, r, EPSILON);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, r);
    }

    protected generateMeshData(): void {
        const cnf = this.config as CircleGeometryConfig;
        const thetaStart = cnf.thetaStart;
        const thetaLength = cnf.thetaLength;
        const radius = cnf.radius;
        const segments = cnf.segments;

        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];

        positions.push(0, 0, 0);
        normals.push(0, 0, 1);
        uvs.push(0.5, 0.5);
        const centerId = 0;

        const ringIds: number[] = [];
        const segStep = thetaLength / segments;
        for (let i = 0; i <= segments; i++) {
            const ang = thetaStart + i * segStep;
            const x = Math.cos(ang) * radius;
            const y = Math.sin(ang) * radius;
            const u = x / radius * 0.5 + 0.5;
            const v = y / radius * 0.5 + 0.5;
            positions.push(x, y, 0);
            normals.push(0, 0, 1);
            uvs.push(u, v);
            ringIds.push(positions.length / 3 - 1);
        }

        for (let i = 0; i < segments; i++) {
            indices.push(centerId, ringIds[i], ringIds[i + 1]);
        }

        this._positions = new Float32Array(positions);
        this._normals = new Float32Array(normals);
        this._uvs = new Float32Array(uvs);
        this._indices = this.vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    }

}