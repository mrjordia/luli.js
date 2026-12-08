import { Nullable } from "../util/nullable";
import { AbstractGeometry, AbstractGeometryConfig } from "./abstract-geometry";
import { IndexInfo } from './vertex-input-bundle';

/**
 * 索引几何体配置。
 * @group 几何
 */
export interface AbstractIndexedGeometryConfig extends AbstractGeometryConfig {
}

/**
 * 索引几何体抽象基类（顶点属性 + 索引缓冲）。
 * @group 几何
 */
export abstract class AbstractIndexedGeometry extends AbstractGeometry {

    public get indexCount(): number {
        return this._vertexInputBundle.index!.count;
    }

    protected _indices!: Uint16Array | Uint32Array;

    public get indices(): Uint16Array | Uint32Array {
        return this._indices;
    }

    public get indexBuffer(): Nullable<IndexInfo> {
        return this._vertexInputBundle.index;
    }

    public get indexFormat(): GPUIndexFormat {
        return this._vertexInputBundle.index!.format!;
    }

    public initWebGPUBuffers(): void {
        if (this.initialized) return;
        super.initWebGPUBuffers();
        this._vertexInputBundle.setIndex(this._indices);
    }

}