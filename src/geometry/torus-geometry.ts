import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";
import * as Algebra from "../math/algebra";

/**
 * 圆环几何体配置。
 * @group 几何
 */
export interface TorusGeometryConfig extends AbstractMeshGeometryConfig {
    radius: number;
    tube: number;
    radialSegments: number;
    tubularSegments: number;
    arc: number;
}

/**
 * 圆环（Torus）几何体。
 * @group 几何
 */
export class TorusGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<TorusGeometryConfig> = {}) {
        super({
            radius: 1,
            tube: 0.4,
            radialSegments: 16,
            tubularSegments: 32,
            arc: Math.PI * 2,
            ...config
        } as TorusGeometryConfig);
    }

    protected updateSize(): void {
        const cnf = this.config as TorusGeometryConfig;
        const t = cnf.tube;
        const r = cnf.radius + t;
        Algebra.Set6(this.aabb, -r, -t, -r, r, t, r);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, r);
    }

    protected generateMeshData(): void {
        const cnf = this.config as TorusGeometryConfig;
        const arc = cnf.arc;
        const tubularSegments = cnf.tubularSegments;
        const radialSegments = cnf.radialSegments;
        const tube = cnf.tube;
        const radius = cnf.radius;
        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        const rows: number[][] = [];
        const tubularStep = arc / tubularSegments;
        const radialStep = Math.PI * 2 / radialSegments;

        for (let t = 0; t <= tubularSegments; t++) {
            const u = t / tubularSegments;
            const angT = t * tubularStep;
            const cosT = Math.cos(angT);
            const sinT = Math.sin(angT);
            const ringCenterX = cosT * radius;
            const ringCenterZ = sinT * radius;
            const row: number[] = [];
            for (let r = 0; r <= radialSegments; r++) {
                const v = r / radialSegments;
                const angR = r * radialStep;
                const cosR = Math.cos(angR);
                const sinR = Math.sin(angR);
                const tubeOffX = cosR * cosT * tube;
                const tubeOffY = sinR * tube;
                const tubeOffZ = cosR * sinT * tube;
                const px = ringCenterX + tubeOffX;
                const py = tubeOffY;
                const pz = ringCenterZ + tubeOffZ;
                const nx = tubeOffX / tube;
                const ny = tubeOffY / tube;
                const nz = tubeOffZ / tube;
                positions.push(px, py, pz);
                normals.push(nx, ny, nz);
                uvs.push(u, v);
                row.push(positions.length / 3 - 1);
            }
            rows.push(row);
        }

        for (let t = 0; t < tubularSegments; t++) {
            const curr = rows[t];
            const next = rows[t + 1];
            for (let r = 0; r < radialSegments; r++) {
                const a = curr[r];
                const b = curr[r + 1];
                const c = next[r];
                const d = next[r + 1];
                indices.push(a, b, d);
                indices.push(a, d, c);
            }
        }

        this._positions = new Float32Array(positions);
        this._normals = new Float32Array(normals);
        this._uvs = new Float32Array(uvs);
        this._indices = this.vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    }

}