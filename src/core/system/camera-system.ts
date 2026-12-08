import { AbstractSystem } from "./abstract-system";
import { Entity } from "../entity";
import { AbstractCameraComponent } from "../../camera/abstract-camera-component";
import { BUFFER_TYPE, CAMERA_BINDING_INDEX, COMPONENT_TYPE, SYSTEM_PRIORITY, SYSTEM_TYPE } from '../../constant';
import { ResourceManager } from '../resource/resource-manager';
import { GPUBufferResource } from '../resource/gpu-buffer-resource';
import { GPUBindGroupLayoutResource } from "../resource/gpu-bind-group-layout-resource";
import { getGPUDevice } from '../gpu-device-provider';
import type { FogConfig } from '../scene';
import type { Nullable } from '../../util/nullable';
import { FOG_UNIFORM_BYTES, FOG_UNIFORM_FLOATS, packFog } from './fog-uniform';
import {
    DEFAULT_COLOR_MANAGEMENT,
    OUTPUT_UNIFORM_BYTES,
    OUTPUT_UNIFORM_FLOATS,
    ResolvedColorManagementConfig,
    packOutputUniform,
} from '../../color';

/**
 * 相机系统：按需更新相机矩阵与视锥（在变换系统之后执行）。
 * @group 系统
 */
export class CameraSystem extends AbstractSystem {

    public readonly type = SYSTEM_TYPE.CAMERA;
    public readonly priority: number = SYSTEM_PRIORITY.CAMERA;

    private _bindGroup!: GPUBindGroup;
    private _bindGroupLayoutRes!: GPUBindGroupLayoutResource;
    private _data = new Float32Array(16 * 5);
    private _bufferResource!: GPUBufferResource;

    /** 雾 UBO 数据（colorAndEnabled + params），复用数组避免每帧分配 */
    private _fogData = new Float32Array(FOG_UNIFORM_FLOATS);
    private _fogBufferResource!: GPUBufferResource;

    /** 输出变换 UBO：exposureScale / toneMapping / flags / pad */
    private _outputData = new Float32Array(OUTPUT_UNIFORM_FLOATS);
    private _outputBufferResource!: GPUBufferResource;

    constructor() {
        super();
        this.initialize();
    }

    protected initResource(): void {
        this._bindGroupLayoutRes = new GPUBindGroupLayoutResource({
            entries: [
                {
                    binding: CAMERA_BINDING_INDEX.VIEW_PROJECTION_MATRIX,
                    visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
                    buffer: { type: BUFFER_TYPE.UNIFORM }
                },
                // 雾参数与相机矩阵同组：默认 maxBindGroups=4 已被 camera/light/transform/material 用满
                {
                    binding: CAMERA_BINDING_INDEX.FOG,
                    visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
                    buffer: { type: BUFFER_TYPE.UNIFORM }
                },
                {
                    binding: CAMERA_BINDING_INDEX.OUTPUT,
                    visibility: GPUShaderStage.FRAGMENT,
                    buffer: { type: BUFFER_TYPE.UNIFORM }
                }
            ]
        });

        this._bufferResource = new GPUBufferResource({
            size: 16 * 5 * 4,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        });

        // 以 _fogData 作为重建数据源：设备丢失恢复时会回放当前雾参数
        this._fogBufferResource = new GPUBufferResource({
            size: FOG_UNIFORM_BYTES,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        }, this._fogData);

        this._outputBufferResource = new GPUBufferResource({
            size: OUTPUT_UNIFORM_BYTES,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        }, this._outputData);

        this._bindGroup = getGPUDevice().createBindGroup({
            layout: this._bindGroupLayoutRes.layout,
            entries: [
                { binding: CAMERA_BINDING_INDEX.VIEW_PROJECTION_MATRIX, resource: { buffer: this._bufferResource.buffer! } },
                { binding: CAMERA_BINDING_INDEX.FOG, resource: { buffer: this._fogBufferResource.buffer! } },
                { binding: CAMERA_BINDING_INDEX.OUTPUT, resource: { buffer: this._outputBufferResource.buffer! } }
            ]
        });
    }

    /**
     * 更新相机矩阵与雾参数。
     * @param fog 已解析的生效雾配置（视口覆盖优先）；null 表示关闭雾
     */
    public updateData(
        camera: AbstractCameraComponent,
        fog: Nullable<FogConfig> = null,
        colorManagement: ResolvedColorManagementConfig = DEFAULT_COLOR_MANAGEMENT
    ): void {
        const data = this._data;
        data.set(camera.viewMatrix.elements, 0);
        data.set(camera.inverseViewMatrix.elements, 16)
        data.set(camera.projectionMatrix.elements, 16 * 2);
        data.set(camera.inverseProjectionMatrix.elements, 16 * 3);
        data.set(camera.viewProjectionMatrix.elements, 16 * 4);
        this._bufferResource.write(data, 0);

        // 新管线：雾色按线性空间打包
        packFog(fog, this._fogData, true);
        this._fogBufferResource.write(this._fogData, 0);

        packOutputUniform(colorManagement, this._outputData);
        this._outputBufferResource.write(this._outputData, 0);
    }

    public update(_delta: number, entities: Entity[]): void {
        // 实体级 update 由 TransformSystem 统一驱动，这里只负责刷新相机矩阵，
        // 避免同一实体每帧被调用多次（历史上这里重复调用过一次）。
        const traverseEntities = (entity: Entity) => {
            if (!entity.enabled) return;
            const cameraComp = entity.getComponent<AbstractCameraComponent>(COMPONENT_TYPE.CAMERA);
            if (cameraComp) {
                cameraComp.updateMatrices();
            }
            entity.children.forEach(traverseEntities);
        };

        entities.forEach(rootEntity => traverseEntities(rootEntity));
    }

    public get bindGroup(): GPUBindGroup {
        return this._bindGroup;
    }

    public get bindGroupLayout(): GPUBindGroupLayout {
        return this._bindGroupLayoutRes.layout;
    }

    public destroy(): void {
        if (this._bufferResource) {
            ResourceManager.instance.release(this._bufferResource);
            (this._bufferResource as any) = null;
        }
        if (this._fogBufferResource) {
            ResourceManager.instance.release(this._fogBufferResource);
            (this._fogBufferResource as any) = null;
        }
        if (this._outputBufferResource) {
            ResourceManager.instance.release(this._outputBufferResource);
            (this._outputBufferResource as any) = null;
        }
        if (this._bindGroupLayoutRes) {
            ResourceManager.instance.release(this._bindGroupLayoutRes);
            (this._bindGroupLayoutRes as any) = null;
        }
    }

}