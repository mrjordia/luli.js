import { Component, ComponentConfig } from '../core/component';
import { COMPONENT_TYPE, MAX_BONES } from '../constant';
import { Skeleton } from './skeleton';
import { Matrix44 } from '../math/matrix44';
import { GPUBufferResource } from '../core/resource/gpu-buffer-resource';
import { ResourceManager } from '../core/resource/resource-manager';

/**
 * 骨骼组件：为蒙皮网格提供骨骼层级与动画目标（骨骼世界矩阵 / 调色板）。
 * @group 动画
 */
export class SkeletonComponent extends Component {
    public readonly skeleton: Skeleton;
    /** 实际骨骼数量（调色板有效区间） */
    public readonly boneCount: number;
    /** 模型空间下的骨骼世界矩阵数组 */
    public readonly boneWorldMatrices: Matrix44[];
    /** 蒙皮矩阵调色板（列主序 mat4 数组），直接供 GPU 使用 */
    public readonly skinPalette: Float32Array;
    /** 骨骼矩阵 GPU  Uniform 缓冲区 */
    private _bufferRes: GPUBufferResource | null = null;
    /** 实际骨骼区间的调色板视图，避免每帧 subarray 分配 */
    private readonly _paletteView: Float32Array;
    /** 已上传到 GPU 的 Buffer revision，用于设备恢复后重新上传调色板 */
    private _lastUploadedRevision = -1;
    public needUpdate: boolean = true;

    constructor(skeleton: Skeleton, config: ComponentConfig = {}) {
        super(COMPONENT_TYPE.SKELETON, config);
        this.skeleton = skeleton;

        const boneCount = skeleton.getBoneCount();
        this.boneCount = boneCount;
        this.boneWorldMatrices = new Array(boneCount);
        for (let i = 0; i < boneCount; i++) {
            this.boneWorldMatrices[i] = new Matrix44();
        }

        // 调色板固定 MAX_BONES 大小，匹配 UBO 容量
        this.skinPalette = new Float32Array(MAX_BONES * 16);
        // 默认填充恒等矩阵：未播放动画/无 AnimationComponent 时保持绑定姿态
        for (let i = 0; i < MAX_BONES; i++) {
            const offset = i * 16;
            this.skinPalette[offset] = 1;
            this.skinPalette[offset + 5] = 1;
            this.skinPalette[offset + 10] = 1;
            this.skinPalette[offset + 15] = 1;
        }

        this._paletteView = this.skinPalette.subarray(
            0,
            Math.min(boneCount, MAX_BONES) * 16
        );
    }

    /** 获取 GPU 缓冲区，懒加载创建 */
    public get bufferResource(): GPUBufferResource {
        if (!this._bufferRes) {
            this._createBuffer();
        } else if (this._lastUploadedRevision !== this._bufferRes.revision) {
            // 设备丢失恢复后 GPUBufferResource 已重建，需要重新上传完整调色板
            // （重建后的缓冲区是零初始化，未使用骨骼槽位必须恢复为 identity）
            this.uploadPalette(true);
        }
        return this._bufferRes!;
    }

    private _createBuffer(): void {
        this._bufferRes = new GPUBufferResource({
            size: MAX_BONES * 16 * 4, // 128 根骨骼 × mat4(16float) × 4字节
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        });
        // 初始化 GPU 数据为恒等骨骼调色板
        this._bufferRes.write(this.skinPalette, 0);
        this._lastUploadedRevision = this._bufferRes.revision;
    }

    /**
     * 将当前调色板数据写入 GPU。
     * @param full true 时写入完整 MAX_BONES（设备恢复后需要恢复 identity 尾段）；
     *             false 时只写实际骨骼区间。
     */
    public uploadPalette(full = false): void {
        if (!this._bufferRes) {
            this._createBuffer();
            return;
        }
        const data = full ? this.skinPalette : this._paletteView;
        if (data.length > 0) {
            this._bufferRes.write(data, 0);
        }
        this._lastUploadedRevision = this._bufferRes.revision;
    }

    public destroy(): void {
        if (this._bufferRes) {
            ResourceManager.instance.release(this._bufferRes);
            this._bufferRes = null;
        }
        this._lastUploadedRevision = -1;
    }
}