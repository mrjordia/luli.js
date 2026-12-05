import { AbstractMeshGeometry } from "./abstract-mesh-geometry";
import { VERTEX_ATTRIBUTE_LOCATION, VERTEX_FORMAT } from "../constant";

/**
 * 蒙皮网格几何体抽象类。
 * 在普通网格几何体的基础上增加骨骼索引(boneIndices)与骨骼权重(boneWeights)顶点数据。
 *
 * 每个顶点固定包含 4 个骨骼索引与 4 个骨骼权重:
 *  - boneIndices: Uint8Array(uint8x4) 或 Uint16Array(uint16x4)
 *  - boneWeights: Float32Array(float32x4)
 *
 * 子类需要在 generateBoneData() 中根据顶点数生成上述数据。
 */
export abstract class SkinnedMeshGeometry extends AbstractMeshGeometry {
    /** 骨骼索引顶点输入标准 location */
    public static readonly JOINTS_LOCATION = VERTEX_ATTRIBUTE_LOCATION.JOINTS;
    public static readonly JOINTS_LOCATION_KEY = 'jointsLocation';
    /** 骨骼权重顶点输入标准 location */
    public static readonly WEIGHTS_LOCATION = VERTEX_ATTRIBUTE_LOCATION.WEIGHTS;
    public static readonly WEIGHTS_LOCATION_KEY = 'weightsLocation';

    protected _boneIndices!: Uint8Array | Uint16Array;
    protected _boneWeights!: Float32Array;

    /**
     * 生成骨骼顶点数据, 在此设置 _boneIndices 与 _boneWeights。
     * 数据长度必须为 顶点数 * 4。
     */
    protected abstract generateBoneData(): void;

    protected generateData(): void {
        super.generateData();
        this.generateBoneData();
    }

    public get boneIndices(): Uint8Array | Uint16Array {
        return this._boneIndices;
    }

    public get boneWeights(): Float32Array {
        return this._boneWeights;
    }

    public get isSkinned(): boolean {
        return true;
    }

    /** 骨骼索引顶点格式, 由数据类型决定 */
    public get boneIndexFormat(): VERTEX_FORMAT.UINT8X4 | VERTEX_FORMAT.UINT16X4 {
        return this._boneIndices instanceof Uint16Array ? VERTEX_FORMAT.UINT16X4 : VERTEX_FORMAT.UINT8X4;
    }

    public initWebGPUBuffers(): void {
        if (this.initialized) return;
        this.validateBoneData();
        super.initWebGPUBuffers();

        this._vertexInputBundle.addBoneIndexEntry(
            SkinnedMeshGeometry.JOINTS_LOCATION,
            this._boneIndices,
            GPUBufferUsage.VERTEX
        );

        this._vertexInputBundle.addBoneWeightEntry(
            SkinnedMeshGeometry.WEIGHTS_LOCATION,
            this._boneWeights,
            GPUBufferUsage.VERTEX
        );
    }

    protected validateBoneData(): void {
        if (!this._boneIndices || !this._boneWeights) {
            throw new Error('SkinnedMeshGeometry: 骨骼顶点数据未生成, 请在 generateBoneData() 中设置 _boneIndices 与 _boneWeights!');
        }

        const expected = this.vertexCount * 4;
        if (this._boneIndices.length !== expected) {
            throw new Error(`SkinnedMeshGeometry: boneIndices 长度应为 ${expected} (顶点数 ${this.vertexCount} * 4), 实际为 ${this._boneIndices.length}!`);
        }
        if (this._boneWeights.length !== expected) {
            throw new Error(`SkinnedMeshGeometry: boneWeights 长度应为 ${expected} (顶点数 ${this.vertexCount} * 4), 实际为 ${this._boneWeights.length}!`);
        }
    }

    public destroy(): void {
        super.destroy();
        (this._boneIndices as any) = null;
        (this._boneWeights as any) = null;
    }
}
