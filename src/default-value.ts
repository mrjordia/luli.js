import { UNIFORM_BUFFER_SIZE } from './constant';
import { GPUBufferResource } from './core/resource/gpu-buffer-resource';
import { GPUSamplerResource } from './core/resource/gpu-sampler-resource';
import { ResourceManager } from './core/resource/resource-manager';
import { AbstractTexture } from './texture/abstract-texture';
import { SolidCubeTexture } from './texture/solid-cube-texture';
import { TextureManager } from './texture/texture-manager';

export class DefaultValue {

    private constructor() {
        console.warn('[DefaultValue]:请使用静态属性和方法,无需实例化!');
    }

    private static _samplerRes?: GPUSamplerResource;
    public static get sampler(): GPUSampler {
        if (this._samplerRes) return this._samplerRes.sampler;
        this._samplerRes = new GPUSamplerResource({
            minFilter: "linear",
            magFilter: "linear",
            addressModeU: "clamp-to-edge",
            addressModeV: "clamp-to-edge",
        });
        return this._samplerRes.sampler;
    }

    private static _emptyUniformBufferRes?: GPUBufferResource;
    public static get emptyUniformBuffer(): GPUBuffer {
        if (this._emptyUniformBufferRes) return this._emptyUniformBufferRes.buffer;
        const bufSz = UNIFORM_BUFFER_SIZE;
        this._emptyUniformBufferRes = new GPUBufferResource({
            size: bufSz,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
        });
        const ed = new Uint8Array(bufSz);
        this._emptyUniformBufferRes.write(ed, 0);
        return this._emptyUniformBufferRes.buffer;
    }

    public static get emptyTexture(): AbstractTexture {
        return TextureManager.instance.getWhiteTexture();
    }

    public static get emptyCubeTexture(): SolidCubeTexture {
        return TextureManager.instance.getEmptyCubeTexture();
    }

    public static destroy(): void {
        if (this._samplerRes) ResourceManager.instance.release(this._samplerRes);
        if (this._emptyUniformBufferRes) ResourceManager.instance.release(this._emptyUniformBufferRes);
        (this._samplerRes as any) = undefined;
        (this._emptyUniformBufferRes as any) = undefined;
    }

}