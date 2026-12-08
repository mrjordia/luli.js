import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";
import * as Algebra from "../math/algebra";

/**
 * 胶囊体几何体配置。
 * @group 几何
 */
export interface CapsuleGeometryConfig extends AbstractMeshGeometryConfig {
    radius: number;
    height: number;
    radialSegments: number;
    heightSegments: number;
    capSegments: number;
}

/**
 * 胶囊体（Capsule）几何体。
 * @group 几何
 */
export class CapsuleGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<CapsuleGeometryConfig> = {}) {
        super({
            radius: 0.5,
            height: 2,
            radialSegments: 24,
            heightSegments: 1,
            capSegments: 12,
            ...config
        } as CapsuleGeometryConfig);
    }

    protected updateSize(): void {
        const cnf = this.config as CapsuleGeometryConfig;
        const r = cnf.radius;
        const h = cnf.height;
        const halfBody = h / 2 - r;
        Algebra.Set6(this.aabb, -r, -halfBody, -r, r, halfBody, r);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, Math.sqrt(r * r + halfBody * halfBody));
    }

    protected generateMeshData(): void {
        const cnf = this.config as CapsuleGeometryConfig;

        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        const bodyHalf = cnf.height / 2 - cnf.radius;

        this.generateBody(positions, normals, uvs, indices, bodyHalf);
        this.generateCap(positions, normals, uvs, indices, -bodyHalf, true);
        this.generateCap(positions, normals, uvs, indices, bodyHalf, false);

        this._positions = new Float32Array(positions);
        this._normals = new Float32Array(normals);
        this._uvs = new Float32Array(uvs);
        this._indices = this.vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    }

    private generateBody(pos: number[], nor: number[], uv: number[], idx: number[], halfBody: number): void {
        const cnf = this.config as CapsuleGeometryConfig;
        const rows: number[][] = [];
        const r = cnf.radius;
        const radialSegments = cnf.radialSegments;
        const heightSegments = cnf.heightSegments;
        const radialStep = Math.PI * 2 / radialSegments;
        const hStep = (halfBody * 2) / heightSegments;
        for (let y = 0; y <= heightSegments; y++) {
            const row: number[] = [];
            const yPos = -halfBody + y * hStep;
            const v = y / heightSegments;
            for (let x = 0; x <= radialSegments; x++) {
                const ang = x * radialStep;
                const sx = Math.cos(ang);
                const sz = Math.sin(ang);
                const px = sx * r;
                const pz = sz * r;
                const py = yPos;
                const nx = sx;
                const nz = sz;
                const ny = 0;
                const u = x / radialSegments;
                pos.push(px, py, pz);
                nor.push(nx, ny, nz);
                uv.push(u, v);
                row.push(pos.length / 3 - 1);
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
                idx.push(a, d, b);
                idx.push(a, c, d);
            }
        }
    }

    private generateCap(pos: number[], nor: number[], uv: number[], idx: number[], offsetY: number, isBottom: boolean): void {
        const cnf = this.config as CapsuleGeometryConfig;
        const rows: number[][] = [];
        const r = cnf.radius;
        const radialSegments = cnf.radialSegments;
        const capSegments = cnf.capSegments;
        const radialStep = Math.PI * 2 / radialSegments;
        const thetaStep = Math.PI / 2 / capSegments;
        const startT = isBottom ? Math.PI / 2 : 0;
        for (let t = 0; t <= capSegments; t++) {
            const row: number[] = [];
            const theta = startT + t * thetaStep;
            const sinT = Math.sin(theta);
            const cosT = Math.cos(theta);
            const v = isBottom ? t / capSegments : 1 - t / capSegments;
            for (let x = 0; x <= radialSegments; x++) {
                const ang = x * radialStep;
                const sinP = Math.sin(ang);
                const cosP = Math.cos(ang);
                const px = cosP * sinT * r;
                const pz = sinP * sinT * r;
                const py = cosT * r + offsetY;
                const nx = cosP * sinT;
                const ny = cosT;
                const nz = sinP * sinT;
                const u = x / radialSegments;
                pos.push(px, py, pz);
                nor.push(nx, ny, nz);
                uv.push(u, v);
                row.push(pos.length / 3 - 1);
            }
            rows.push(row);
        }

        for (let t = 0; t < capSegments; t++) {
            const curr = rows[t];
            const next = rows[t + 1];
            for (let x = 0; x < radialSegments; x++) {
                const a = curr[x];
                const b = curr[x + 1];
                const c = next[x];
                const d = next[x + 1];
                if (isBottom) {
                    idx.push(a, b, d);
                    idx.push(a, d, c);
                } else {
                    idx.push(a, b, d);
                    idx.push(a, d, c);
                }
            }
        }
    }

}