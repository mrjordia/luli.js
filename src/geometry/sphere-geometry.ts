import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";
import * as Algebra from "../math/algebra";

/**
 * 球几何体配置。
 * @group 几何
 */
export interface SphereGeometryConfig extends AbstractMeshGeometryConfig {
    radius: number;
    widthSegments: number;
    heightSegments: number;
    phiStart: number;
    phiLength: number;
    thetaStart: number;
    thetaLength: number;
}

/**
 * 球（Sphere）几何体。
 * @group 几何
 */
export class SphereGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<SphereGeometryConfig> = {}) {
        super({
            radius: 1,
            widthSegments: 32,
            heightSegments: 16,
            phiStart: 0,
            phiLength: Math.PI * 2,
            thetaStart: 0,
            thetaLength: Math.PI,
            ...config
        } as SphereGeometryConfig);
    }

    protected updateSize(): void {
        const r = (this.config as SphereGeometryConfig).radius;
        Algebra.Set6(this.aabb, -r, -r, -r, r, r, r);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, r);
    }

    protected generateMeshData(): void {
        const cnf = this.config as SphereGeometryConfig;
        const radius = cnf.radius;
        const widthSegments = Math.max(3, Math.floor(cnf.widthSegments));
        const heightSegments = Math.max(2, Math.floor(cnf.heightSegments));
        const phiStart = cnf.phiStart;
        const phiLength = cnf.phiLength;
        const thetaStart = cnf.thetaStart;
        const thetaLength = cnf.thetaLength;

        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        const rows: number[][] = [];

        const phiStep = phiLength / widthSegments;
        const thetaStep = thetaLength / heightSegments;

        for (let y = 0; y <= heightSegments; y++) {
            const row: number[] = [];
            const theta = thetaStart + y * thetaStep;
            const sinTheta = Math.sin(theta);
            const cosTheta = Math.cos(theta);
            for (let x = 0; x <= widthSegments; x++) {
                const phi = phiStart + x * phiStep;
                const sinPhi = Math.sin(phi);
                const cosPhi = Math.cos(phi);
                const px = radius * sinTheta * cosPhi;
                const py = radius * cosTheta;
                const pz = radius * sinTheta * sinPhi;
                const nx = px / radius;
                const ny = py / radius;
                const nz = pz / radius;
                const u = x / widthSegments;
                const v = 1 - y / heightSegments;
                positions.push(px, py, pz);
                normals.push(nx, ny, nz);
                uvs.push(u, v);
                row.push(positions.length / 3 - 1);
            }
            rows.push(row);
        }

        for (let y = 0; y < heightSegments; y++) {
            const curr = rows[y];
            const next = rows[y + 1];
            for (let x = 0; x < widthSegments; x++) {
                const a = curr[x];
                const b = curr[x + 1];
                const c = next[x];
                const d = next[x + 1];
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