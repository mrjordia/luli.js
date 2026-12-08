import { AbstractMeshGeometry, AbstractMeshGeometryConfig } from "./abstract-mesh-geometry";
import { Vector3 } from '../math/vector3';
import * as Algebra from "../math/algebra";

enum AXIS_NAME {
    X = 'x',
    Y = 'y',
    Z = 'z'
}

interface FaceConfig {
    normal: Vector3;
    axis1: AXIS_NAME;
    min1: number;
    max1: number;
    segments1: number;
    axis2: AXIS_NAME;
    min2: number;
    max2: number;
    segments2: number;
    fixedAxis: AXIS_NAME;
    fixedValue: number;
    reverseWinding: boolean;
}

/**
 * 立方体几何体配置。
 * @group 几何
 */
export interface BoxGeometryConfig extends AbstractMeshGeometryConfig {
    width: number;
    height: number;
    depth: number;
    widthSegments: number;
    heightSegments: number;
    depthSegments: number;
}

/**
 * 立方体（Box）几何体。
 * @group 几何
 */
export class BoxGeometry extends AbstractMeshGeometry {

    constructor(config: Partial<BoxGeometryConfig> = {}) {
        super({
            width: 1,
            height: 1,
            depth: 1,
            widthSegments: 1,
            heightSegments: 1,
            depthSegments: 1,
            ...config
        } as BoxGeometryConfig);
    }

    protected updateSize(): void {
        const cnf = this.config as BoxGeometryConfig;
        const hw = cnf.width * 0.5;
        const hh = cnf.height * 0.5;
        const hd = cnf.depth * 0.5;
        Algebra.Set6(this.aabb, -hw, -hh, -hd, hw, hh, hd);
        Algebra.Set4(this.boundingSphere, 0, 0, 0, Math.sqrt(hw * hw + hh * hh + hd * hd));
    }

    protected generateMeshData(): void {
        const cnf = this.config as BoxGeometryConfig;
        const hw = cnf.width * 0.5;
        const hh = cnf.height * 0.5;
        const hd = cnf.depth * 0.5;
        const ws = cnf.widthSegments;
        const hs = cnf.heightSegments;
        const ds = cnf.depthSegments;

        const positionArray: number[] = [];
        const normalArray: number[] = [];
        const uvArray: number[] = [];
        const indexArray: number[] = [];
        const faceVertexMap = new Map<string, number>();

        const faceConfigs = [
            {
                normal: new Vector3(0, 0, -1),
                axis1: AXIS_NAME.X, min1: -hw, max1: hw, segments1: ws,
                axis2: AXIS_NAME.Y, min2: -hh, max2: hh, segments2: hs,
                fixedAxis: AXIS_NAME.Z, fixedValue: -hd,
                reverseWinding: false
            },
            {
                normal: new Vector3(0, 0, 1),
                axis1: AXIS_NAME.X, min1: -hw, max1: hw, segments1: ws,
                axis2: AXIS_NAME.Y, min2: -hh, max2: hh, segments2: hs,
                fixedAxis: AXIS_NAME.Z, fixedValue: hd,
                reverseWinding: true
            },
            {
                normal: new Vector3(1, 0, 0),
                axis1: AXIS_NAME.Z, min1: -hd, max1: hd, segments1: ds,
                axis2: AXIS_NAME.Y, min2: -hh, max2: hh, segments2: hs,
                fixedAxis: AXIS_NAME.X, fixedValue: hw,
                reverseWinding: false
            },
            {
                normal: new Vector3(-1, 0, 0),
                axis1: AXIS_NAME.Z, min1: -hd, max1: hd, segments1: ds,
                axis2: AXIS_NAME.Y, min2: -hh, max2: hh, segments2: hs,
                fixedAxis: AXIS_NAME.X, fixedValue: -hw,
                reverseWinding: true
            },
            {
                normal: new Vector3(0, 1, 0),
                axis1: AXIS_NAME.X, min1: -hw, max1: hw, segments1: ws,
                axis2: AXIS_NAME.Z, min2: -hd, max2: hd, segments2: ds,
                fixedAxis: AXIS_NAME.Y, fixedValue: hh,
                reverseWinding: false
            },
            {
                normal: new Vector3(0, -1, 0),
                axis1: AXIS_NAME.X, min1: -hw, max1: hw, segments1: ws,
                axis2: AXIS_NAME.Z, min2: -hd, max2: hd, segments2: ds,
                fixedAxis: AXIS_NAME.Y, fixedValue: -hh,
                reverseWinding: true
            }
        ];

        faceConfigs.forEach(config => {
            this._generateFaceData(config, positionArray, normalArray, uvArray, indexArray, faceVertexMap);
        });

        this._positions = new Float32Array(positionArray);
        this._normals = new Float32Array(normalArray);
        this._uvs = new Float32Array(uvArray);
        this._indices = this.vertexCount > 65535 ? new Uint32Array(indexArray) : new Uint16Array(indexArray);
    }

    private _generateFaceData(config: FaceConfig, positions: number[], normals: number[], uvs: number[], indices: number[], vertexMap: Map<string, number>): void {
        const {
            normal, axis1, min1, max1, segments1,
            axis2, min2, max2, segments2,
            fixedAxis, fixedValue,
            reverseWinding
        } = config;

        const step1 = (max1 - min1) / segments1;
        const step2 = (max2 - min2) / segments2;

        const localToGlobalIndexMap: number[] = [];

        for (let i2 = 0; i2 <= segments2; i2++) {
            for (let i1 = 0; i1 <= segments1; i1++) {
                const val1 = min1 + i1 * step1;
                const val2 = min2 + i2 * step2;

                const vertex = new Vector3(0, 0, 0);
                vertex[axis1] = val1;
                vertex[axis2] = val2;
                vertex[fixedAxis] = fixedValue;

                const uvX = (val1 - min1) / (max1 - min1);
                const uvY = (val2 - min2) / (max2 - min2);

                const key = [
                    vertex.x.toFixed(6), vertex.y.toFixed(6), vertex.z.toFixed(6),
                    normal.x.toFixed(6), normal.y.toFixed(6), normal.z.toFixed(6)
                ].join(',');

                let globalIndex: number;
                if (!vertexMap.has(key)) {
                    globalIndex = vertexMap.size;
                    positions.push(vertex.x, vertex.y, vertex.z);
                    normals.push(normal.x, normal.y, normal.z);
                    uvs.push(uvX, uvY);
                    vertexMap.set(key, globalIndex);
                } else {
                    globalIndex = vertexMap.get(key)!;
                }

                localToGlobalIndexMap.push(globalIndex);
            }
        }

        for (let i2 = 0; i2 < segments2; i2++) {
            for (let i1 = 0; i1 < segments1; i1++) {
                const rowOffset = i2 * (segments1 + 1);
                const v0 = rowOffset + i1;
                const v1 = rowOffset + i1 + 1;
                const v2 = (rowOffset + segments1 + 1) + i1 + 1;
                const v3 = (rowOffset + segments1 + 1) + i1;

                const g0 = localToGlobalIndexMap[v0];
                const g1 = localToGlobalIndexMap[v1];
                const g2 = localToGlobalIndexMap[v2];
                const g3 = localToGlobalIndexMap[v3];

                if (reverseWinding) {
                    indices.push(g0, g1, g2, g0, g2, g3);
                } else {
                    indices.push(g0, g2, g1, g0, g3, g2);
                }
            }
        }
    }

}