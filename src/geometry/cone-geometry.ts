import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";
import * as Algebra from "../math/algebra";

/**
 * 圆锥几何体配置。
 * @group 几何
 */
export interface ConeGeometryConfig extends AbstractMeshGeometryConfig {
    radius: number;
    height: number;
    radialSegments: number;
    heightSegments: number;
    openEnded: boolean;
    thetaStart: number;
    thetaLength: number;
}

/**
 * 圆锥（Cone）几何体。
 * @group 几何
 */
export class ConeGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<ConeGeometryConfig> = {}) {
        super({
            radius: 1,
            height: 1,
            radialSegments: 32,
            heightSegments: 1,
            openEnded: false,
            thetaStart: 0,
            thetaLength: Math.PI * 2,
            ...config
        } as ConeGeometryConfig);
    }

    protected updateSize(): void {
        const cnf = this.config as ConeGeometryConfig;
        const halfH = cnf.height / 2;
        const r = cnf.radius;
        Algebra.Set6(this.aabb, -r, -halfH, -r, r, halfH, r);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, Math.sqrt(r * r + halfH * halfH));
    }

    protected generateMeshData(): void {
        const cnf = this.config as ConeGeometryConfig;
        const height = cnf.height;
        const radius = cnf.radius;
        const heightSegments = cnf.heightSegments;
        const radialSegments = cnf.radialSegments;
        const thetaLength = cnf.thetaLength;
        const thetaStart = cnf.thetaStart;
        const openEnded = cnf.openEnded;

        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        const rows: number[][] = [];
        const halfH = height / 2;
        const hStep = height / heightSegments;
        const radialStep = thetaLength / radialSegments;
        const slope = radius / height;

        for (let y = 0; y <= heightSegments; y++) {
            const t = y / heightSegments;
            const currR = radius * (1 - t);
            const yPos = -halfH + y * hStep;
            const row: number[] = [];
            for (let x = 0; x <= radialSegments; x++) {
                const ang = thetaStart + x * radialStep;
                const sx = Math.cos(ang);
                const sz = Math.sin(ang);
                const px = sx * currR;
                const pz = sz * currR;
                const py = yPos;
                const nx = sx;
                const nz = sz;
                const ny = slope;
                const len = Math.hypot(nx, ny, nz);
                const nnx = nx / len;
                const nny = ny / len;
                const nnz = nz / len;
                const u = x / radialSegments;
                const v = 1 - t;
                positions.push(px, py, pz);
                normals.push(nnx, nny, nnz);
                uvs.push(u, v);
                row.push(positions.length / 3 - 1);
            }
            rows.push(row);
        }

        for (let y = 0; y < heightSegments; y++) {
            const curr = rows[y];
            const next = rows[y + 1];
            for (let x = 0; x < radialSegments; x++) {
                const a = curr[x];
                const b = curr[x + 1];
                const c = next[x];
                const d = next[x + 1];
                indices.push(a, d, b);
                indices.push(a, c, d);
            }
        }

        if (!openEnded) {
            this.generateBottomCap(positions, normals, uvs, indices, -halfH);
        }

        this._positions = new Float32Array(positions);
        this._normals = new Float32Array(normals);
        this._uvs = new Float32Array(uvs);
        this._indices = this.vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    }

    private generateBottomCap(pos: number[], nor: number[], uv: number[], idx: number[], y: number) {
        const cnf = this.config as ConeGeometryConfig;
        const thetaLength = cnf.thetaLength;
        const radialSegments = cnf.radialSegments;
        const radius = cnf.radius;
        const thetaStart = cnf.thetaStart;
        const radialStep = thetaLength / radialSegments;

        pos.push(0, y, 0);
        nor.push(0, -1, 0);
        uv.push(0.5, 0.5);
        const centerId = pos.length / 3 - 1;
        const ringIds: number[] = [];
        for (let x = 0; x <= radialSegments; x++) {
            const ang = thetaStart + x * radialStep;
            const sx = Math.cos(ang) * radius;
            const sz = Math.sin(ang) * radius;
            pos.push(sx, y, sz);
            nor.push(0, -1, 0);
            const u = sx / radius * 0.5 + 0.5;
            const v = sz / radius * 0.5 + 0.5;
            uv.push(u, v);
            ringIds.push(pos.length / 3 - 1);
        }

        for (let i = 0; i < radialSegments; i++) {
            idx.push(centerId, ringIds[i], ringIds[i + 1]);
        }
    }

}