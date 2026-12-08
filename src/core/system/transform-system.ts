import { Matrix44 } from '../../math/matrix44';
import { Entity } from '../entity';
import { AbstractSystem } from './abstract-system';
import { BUFFER_TYPE, MAX_BONES, SYSTEM_PRIORITY, SYSTEM_TYPE } from '../../constant';
import { ObjectData } from './object-data';
import { GPUBindGroupLayoutResource } from '../resource/gpu-bind-group-layout-resource';
import { GPUBufferResource } from '../resource/gpu-buffer-resource';
import { ResourceManager } from '../resource/resource-manager';
import { Nullable } from '../../util/nullable';

/**
 * 场景根实体数组 → 已执行世界矩阵更新的帧号。
 * 同一 Scene 被多个 Viewport 渲染时，世界矩阵每帧只需计算一次，
 * 否则 N 个视口会把同一棵场景树算 N 遍（entity.update 也会被重复调用）。
 */
const sceneTransformFrame = new WeakMap<object, number>();

/**
 * 递归刷新实体树的世界矩阵，并驱动 `Entity.update`。
 *
 * 抽成独立导出函数的原因：`TransformSystem.update` 是"帧驱动"入口，而**渲染流程外**
 * 也需要能主动求值（例如需要读取刚创建实体的世界矩阵时）。两者必须共用同一实现，
 * 否则会出现"有的路径更新了世界矩阵、有的没有"的隐性差异。
 *
 * 语义与 `TransformSystem.update` 完全一致：
 *  - 带 `parent` 的实体由根递归覆盖，传入时会被跳过；
 *  - `entity.enabled === false` 时整棵子树不更新（与 Render/Light/Shadow 一致，见 ADR-0004 §3.3）；
 *  - 每个实体的 `entity.update(delta)` 只在此处调用一次。
 *
 * @param entities 根实体列表
 * @param delta 传给 `Entity.update` 的帧间隔（外部手动刷新时传 0 即可）
 */
export function updateWorldMatrices(entities: Entity[], delta = 0): void {
    const updateEntity = (entity: Entity, parentWorldMatrix?: Matrix44) => {
        const transform = entity.transformComponent;
        if (!transform || !entity.enabled) return;

        transform.updateWorldMatrix(parentWorldMatrix);

        // 实体级帧更新只在这里调用一次（Camera/Light 系统不再重复调用）
        entity.update(delta);

        entity.children.forEach(child => {
            updateEntity(child, transform.worldMatrix);
        });
    };

    for (let i = 0; i < entities.length; i++) {
        const rootEntity = entities[i];
        if (rootEntity.parent) continue;
        updateEntity(rootEntity);
    }
}

/**
 * 变换系统：每帧自根到叶更新实体世界矩阵（并向上传播"本地未变则跳过"的优化）。
 * @group 系统
 */
export class TransformSystem extends AbstractSystem {

    public readonly type = SYSTEM_TYPE.TRANSFORM;
    public readonly priority: number = SYSTEM_PRIORITY.TRANSFORM;

    /** 骨骼调色板字节数：MAX_BONES × mat4(16 float) × 4 字节 */
    private static readonly BONE_PALETTE_BYTE_SIZE = MAX_BONES * 16 * 4;
    /** 每隔多少帧清理一次长时间未参与渲染的 ObjectData */
    private static readonly OBJECT_DATA_SWEEP_INTERVAL = 60;
    /** ObjectData 连续多少帧未被渲染即回收（UBO + bindGroup） */
    private static readonly OBJECT_DATA_KEEP_FRAMES = 120;

    private _bindGroupLayoutRes!: GPUBindGroupLayoutResource;
    private _defaultBoneBufferRes!: GPUBufferResource;
    private _dataPool = new Map<string, { data: ObjectData; lastFrame: number }>();
    private _frameId = 0;
    private _lastSweepFrame = -Infinity;

    constructor() {
        super();
        this.initialize();
    }

    protected initResource(): void {
        this._bindGroupLayoutRes = new GPUBindGroupLayoutResource({
            entries: [
                { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: BUFFER_TYPE.UNIFORM } },
                {
                    binding: 1,
                    visibility: GPUShaderStage.VERTEX,
                    buffer: { type: BUFFER_TYPE.UNIFORM, minBindingSize: TransformSystem.BONE_PALETTE_BYTE_SIZE }
                }
            ]
        });

        // 非蒙皮对象/缺少骨架时使用的恒等骨骼调色板，保证蒙皮着色器输出绑定姿态而不是塌缩到原点
        this._defaultBoneBufferRes = new GPUBufferResource({
            size: TransformSystem.BONE_PALETTE_BYTE_SIZE,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        });
        const identityPalette = new Float32Array(MAX_BONES * 16);
        for (let i = 0; i < MAX_BONES; i++) {
            const offset = i * 16;
            identityPalette[offset] = 1;
            identityPalette[offset + 5] = 1;
            identityPalette[offset + 10] = 1;
            identityPalette[offset + 15] = 1;
        }
        this._defaultBoneBufferRes.write(identityPalette, 0);
    }

    public getObjectData(objectId: string, boneBuffer: Nullable<GPUBuffer> = null): ObjectData {
        let entry = this._dataPool.get(objectId);
        if (!entry) {
            entry = {
                data: new ObjectData(this._bindGroupLayoutRes.layout, this._defaultBoneBufferRes.buffer),
                lastFrame: this._frameId,
            };
            this._dataPool.set(objectId, entry);
        }
        entry.lastFrame = this._frameId;
        entry.data.setBoneBuffer(boneBuffer ?? this._defaultBoneBufferRes.buffer);
        return entry.data;
    }

    public update(delta: number, entities: Entity[], frameId?: number): void {
        this._frameId = frameId ?? (this._frameId + 1);

        // frameId 缺省表示外部手动驱动，保持旧行为；由 Engine 驱动时按场景去重
        const alreadyUpdated = frameId !== undefined && sceneTransformFrame.get(entities) === frameId;
        if (frameId !== undefined) sceneTransformFrame.set(entities, frameId);

        if (!alreadyUpdated) {
            updateWorldMatrices(entities, delta);
        }

        this._sweepObjectData();
    }

    /**
     * 回收长时间未参与渲染的 ObjectData（UBO + bindGroup）。
     * 实体被销毁/移除后不会再调用 getObjectData，若不做清理会永久驻留。
     */
    private _sweepObjectData(): void {
        if (this._frameId - this._lastSweepFrame < TransformSystem.OBJECT_DATA_SWEEP_INTERVAL) return;
        this._lastSweepFrame = this._frameId;
        const threshold = this._frameId - TransformSystem.OBJECT_DATA_KEEP_FRAMES;
        for (const [key, entry] of this._dataPool) {
            if (entry.lastFrame >= threshold) continue;
            entry.data.destroy();
            this._dataPool.delete(key);
        }
    }

    public get bindGroupLayout(): GPUBindGroupLayout {
        return this._bindGroupLayoutRes.layout;
    }

    public destroy(): void {
        for (const entry of this._dataPool.values()) {
            entry.data.destroy();
        }
        if (this._defaultBoneBufferRes) {
            ResourceManager.instance.release(this._defaultBoneBufferRes);
            (this._defaultBoneBufferRes as any) = null;
        }
        if (this._bindGroupLayoutRes) {
            ResourceManager.instance.release(this._bindGroupLayoutRes);
            (this._bindGroupLayoutRes as any) = null;
        }
        this._dataPool.clear();
    }

}