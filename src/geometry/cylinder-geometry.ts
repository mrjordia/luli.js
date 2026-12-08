import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";
import * as Algebra from "../math/algebra";

/**
 * 圆柱几何体配置。
 * @group 几何
 */
export interface CylinderGeometryConfig extends AbstractMeshGeometryConfig {
    radiusTop: number;
    radiusBottom: number;
    height: number;
    radialSegments: number;
    heightSegments: number;
    openEnded: boolean;
    thetaStart: number;
    thetaLength: number;
}

/**
 * 圆柱（Cylinder）几何体。
 * @group 几何
 */
export class CylinderGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<CylinderGeometryConfig> = {}) {
        super({
            radiusTop: 1,
            radiusBottom: 1,
            height: 2,
            radialSegments: 32,
            heightSegments: 1,
            openEnded: false,
            thetaStart: 0,
            thetaLength: Math.PI * 2,
            ...config
        } as CylinderGeometryConfig);
    }

    protected updateSize(): void {
        const cnf = this.config as CylinderGeometryConfig;
        const r = Math.max(cnf.radiusTop, cnf.radiusBottom);
        const halfH = cnf.height / 2;
        Algebra.Set6(this.aabb, -r, -halfH, -r, r, halfH, r);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, Math.sqrt(r * r + halfH * halfH));
    }

    protected generateMeshData(): void {
        const cnf = this.config as CylinderGeometryConfig;
        const height = cnf.height;
        const radiusTop = cnf.radiusTop;
        const radiusBottom = cnf.radiusBottom;
        const heightSegments = cnf.heightSegments;
        const radialSegments = cnf.radialSegments;
        const openEnded = cnf.openEnded;
        const thetaStart = cnf.thetaStart;
        const thetaLength = cnf.thetaLength;

        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        const halfH = height / 2;
        const radialStep = thetaLength / radialSegments;
        const hStep = height / heightSegments;
        const rows: number[][] = [];

        for (let y = 0; y <= heightSegments; y++) {
            const row: number[] = [];
            const t = y / heightSegments;
            const yPos = -halfH + y * hStep;
            const currR = radiusBottom * (1 - t) + radiusTop * t;
            for (let x = 0; x <= radialSegments; x++) {
                const ang = thetaStart + x * radialStep;
                const sx = Math.cos(ang);
                const sz = Math.sin(ang);
                const px = sx * currR;
                const pz = sz * currR;
                const py = yPos;

                const nySlope = (radiusTop - radiusBottom) / height;
                const len = Math.hypot(sx, nySlope, sz);
                const nx = sx / len;
                const ny = nySlope / len;
                const nz = sz / len;
                const u = x / radialSegments;
                const v = 1 - t;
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
            this.generateCap(positions, normals, uvs, indices, -halfH, radiusBottom, false);
            this.generateCap(positions, normals, uvs, indices, halfH, radiusTop, true);
        }

        this._positions = new Float32Array(positions);
        this._normals = new Float32Array(normals);
        this._uvs = new Float32Array(uvs);
        this._indices = this.vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    }

    private generateCap(
        pos: number[], nor: number[], uv: number[], idx: number[],
        y: number, r: number, reverseWinding: boolean
    ): void {
        const cnf = this.config as CylinderGeometryConfig;
        const thetaStart = cnf.thetaStart;
        const thetaLength = cnf.thetaLength;
        const radialSegments = cnf.radialSegments;

        const radialStep = thetaLength / radialSegments;

        pos.push(0, y, 0);
        nor.push(0, reverseWinding ? 1 : -1, 0);
        uv.push(0.5, 0.5);
        const centerId = pos.length / 3 - 1;
        const ringIds: number[] = [];
        for (let x = 0; x < radialSegments + 2; x++) {
            const ang = thetaStart + x * radialStep;
            const sx = Math.cos(ang) * r;
            const sz = Math.sin(ang) * r;
            const u = sx / r * 0.5 + 0.5;
            const v = sz / r * 0.5 + 0.5;
            pos.push(sx, y, sz);
            nor.push(0, reverseWinding ? 1 : -1, 0);
            uv.push(u, v);
            ringIds.push(pos.length / 3 - 1);
        }

        for (let i = 0; i < radialSegments + 1; i++) {
            const a = ringIds[i];
            const b = ringIds[i + 1];
            if (reverseWinding) {
                idx.push(centerId, b, a);
            } else {
                idx.push(centerId, a, b);
            }
        }
    }

}