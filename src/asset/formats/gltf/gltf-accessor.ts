import {
    GLTF_ACCESSOR_TYPE,
    GLTF_COMPONENT_TYPE,
    GltfAccessor,
    GltfAccessorSparseIndices,
    GltfRoot,
} from './gltf-types';

/** glTF 访问器原始数组类型（按 `componentType` 归一化）。 */
export type GltfRawArray =
    | Int8Array
    | Uint8Array
    | Int16Array
    | Uint16Array
    | Uint32Array
    | Float32Array;

/** glTF 访问器读取选项。 */
export interface GltfAccessorReaderOptions {
    /** 是否缓存已解码/转换结果，默认 true */
    cache?: boolean;
}

interface GltfAccessorData {
    index: number;
    accessor: GltfAccessor;
    raw: GltfRawArray;
    components: number;
    componentSize: number;
    elementSize: number;
}

const TYPE_COMPONENTS: Record<GLTF_ACCESSOR_TYPE, number> = {
    [GLTF_ACCESSOR_TYPE.SCALAR]: 1,
    [GLTF_ACCESSOR_TYPE.VEC2]: 2,
    [GLTF_ACCESSOR_TYPE.VEC3]: 3,
    [GLTF_ACCESSOR_TYPE.VEC4]: 4,
    [GLTF_ACCESSOR_TYPE.MAT2]: 4,
    [GLTF_ACCESSOR_TYPE.MAT3]: 9,
    [GLTF_ACCESSOR_TYPE.MAT4]: 16,
};

const COMPONENT_BYTE_SIZE: Record<GLTF_COMPONENT_TYPE, number> = {
    [GLTF_COMPONENT_TYPE.BYTE]: 1,
    [GLTF_COMPONENT_TYPE.UNSIGNED_BYTE]: 1,
    [GLTF_COMPONENT_TYPE.SHORT]: 2,
    [GLTF_COMPONENT_TYPE.UNSIGNED_SHORT]: 2,
    [GLTF_COMPONENT_TYPE.UNSIGNED_INT]: 4,
    [GLTF_COMPONENT_TYPE.FLOAT]: 4,
};

function fail(message: string): never {
    throw new Error(`[GltfAccessor] ${message}`);
}

function align4(value: number): number {
    return (value + 3) & ~3;
}

function getTypeComponents(type: GLTF_ACCESSOR_TYPE): number {
    const components = TYPE_COMPONENTS[type];
    if (!components) fail(`未知 accessor.type: ${type}`);
    return components;
}

function getComponentByteSize(componentType: GLTF_COMPONENT_TYPE): number {
    const size = COMPONENT_BYTE_SIZE[componentType];
    if (!size) fail(`未知 accessor.componentType: ${componentType}`);
    return size;
}

function getMatrixRows(type: GLTF_ACCESSOR_TYPE): number {
    switch (type) {
        case GLTF_ACCESSOR_TYPE.MAT2: return 2;
        case GLTF_ACCESSOR_TYPE.MAT3: return 3;
        case GLTF_ACCESSOR_TYPE.MAT4: return 4;
        default: return 0;
    }
}

function getElementByteLength(type: GLTF_ACCESSOR_TYPE, componentSize: number): number {
    const components = getTypeComponents(type);
    const rows = getMatrixRows(type);
    if (rows === 0) return components * componentSize;

    const columnSize = rows * componentSize;
    const columnStride = componentSize < 4 ? align4(columnSize) : columnSize;
    return columnStride * rows;
}

/**
 * 计算元素内第 componentIndex 个分量的字节偏移。
 * MAT2/MAT3/MAT4 在 1/2 字节分量时，每一列需按 4 字节对齐。
 */
function getComponentOffsetInElement(
    type: GLTF_ACCESSOR_TYPE,
    componentIndex: number,
    componentSize: number
): number {
    const rows = getMatrixRows(type);
    if (rows === 0) return componentIndex * componentSize;

    const column = Math.floor(componentIndex / rows);
    const row = componentIndex % rows;
    const columnSize = rows * componentSize;
    const columnStride = componentSize < 4 ? align4(columnSize) : columnSize;
    return column * columnStride + row * componentSize;
}

function createRawArray(componentType: GLTF_COMPONENT_TYPE, length: number): GltfRawArray {
    switch (componentType) {
        case GLTF_COMPONENT_TYPE.BYTE: return new Int8Array(length);
        case GLTF_COMPONENT_TYPE.UNSIGNED_BYTE: return new Uint8Array(length);
        case GLTF_COMPONENT_TYPE.SHORT: return new Int16Array(length);
        case GLTF_COMPONENT_TYPE.UNSIGNED_SHORT: return new Uint16Array(length);
        case GLTF_COMPONENT_TYPE.UNSIGNED_INT: return new Uint32Array(length);
        case GLTF_COMPONENT_TYPE.FLOAT: return new Float32Array(length);
        default: fail(`不支持的 componentType: ${componentType}`);
    }
}

function readComponent(
    view: DataView,
    offset: number,
    componentType: GLTF_COMPONENT_TYPE
): number {
    switch (componentType) {
        case GLTF_COMPONENT_TYPE.BYTE: return view.getInt8(offset);
        case GLTF_COMPONENT_TYPE.UNSIGNED_BYTE: return view.getUint8(offset);
        case GLTF_COMPONENT_TYPE.SHORT: return view.getInt16(offset, true);
        case GLTF_COMPONENT_TYPE.UNSIGNED_SHORT: return view.getUint16(offset, true);
        case GLTF_COMPONENT_TYPE.UNSIGNED_INT: return view.getUint32(offset, true);
        case GLTF_COMPONENT_TYPE.FLOAT: return view.getFloat32(offset, true);
        default: fail(`不支持的 componentType: ${componentType}`);
    }
}

function setRawValue(array: GltfRawArray, index: number, value: number): void {
    (array as unknown as { [key: number]: number })[index] = value;
}

function normalizeComponent(value: number, componentType: GLTF_COMPONENT_TYPE): number {
    switch (componentType) {
        case GLTF_COMPONENT_TYPE.BYTE: return Math.max(value / 127, -1);
        case GLTF_COMPONENT_TYPE.UNSIGNED_BYTE: return value / 255;
        case GLTF_COMPONENT_TYPE.SHORT: return Math.max(value / 32767, -1);
        case GLTF_COMPONENT_TYPE.UNSIGNED_SHORT: return value / 65535;
        case GLTF_COMPONENT_TYPE.UNSIGNED_INT: return value / 4294967295;
        case GLTF_COMPONENT_TYPE.FLOAT: return value;
        default: fail(`不支持的 componentType: ${componentType}`);
    }
}

/**
 * glTF Accessor 读取器。
 * 负责把 accessor + bufferView + buffer 解码为 TypedArray，
 * 支持 byteStride、normalized、sparse，并缓存解码结果。
 */
export class GltfAccessorReader {
    private readonly _json: GltfRoot;
    private readonly _buffers: ArrayBuffer[];
    private readonly _cacheEnabled: boolean;
    private readonly _dataCache = new Map<number, GltfAccessorData>();
    private readonly _floatCache = new Map<number, Float32Array>();
    private readonly _uintCache = new Map<number, Uint32Array>();

    constructor(
        json: GltfRoot,
        buffers: ArrayBuffer[],
        options: GltfAccessorReaderOptions = {}
    ) {
        this._json = json;
        this._buffers = buffers;
        this._cacheEnabled = options.cache !== false;
    }

    public get accessorCount(): number {
        return this._json.accessors?.length ?? 0;
    }

    public getAccessor(index: number): GltfAccessor {
        const accessor = this._json.accessors?.[index];
        if (!accessor) fail(`accessor[${index}] 不存在`);
        return accessor;
    }

    /** 读取原始 componentType 对应的 TypedArray（不做 normalized 转换） */
    public read(index: number): GltfRawArray {
        return this._getAccessorData(index).raw;
    }

    /** 读取并转换为 Float32Array；normalized 属性会按规范归一化 */
    public readAsFloat32(index: number): Float32Array {
        const cached = this._floatCache.get(index);
        if (cached) return cached;

        const data = this._getAccessorData(index);
        const componentType = data.accessor.componentType;
        let out: Float32Array;

        if (componentType === GLTF_COMPONENT_TYPE.FLOAT) {
            out = data.raw as Float32Array;
        } else {
            const raw = data.raw;
            const normalized = data.accessor.normalized === true;
            out = new Float32Array(raw.length);
            for (let i = 0; i < raw.length; i++) {
                out[i] = normalized
                    ? normalizeComponent(raw[i], componentType)
                    : raw[i];
            }
        }

        if (this._cacheEnabled) this._floatCache.set(index, out);
        return out;
    }

    /** 读取并转换为 Uint32Array，用于索引 / JOINTS_0 等整型数据 */
    public readAsUint32(index: number): Uint32Array {
        const cached = this._uintCache.get(index);
        if (cached) return cached;

        const data = this._getAccessorData(index);
        const raw = data.raw;
        const out = new Uint32Array(raw.length);
        for (let i = 0; i < raw.length; i++) {
            const value = raw[i];
            out[i] = value <= 0 ? 0 : Math.trunc(value);
        }

        if (this._cacheEnabled) this._uintCache.set(index, out);
        return out;
    }

    /** 读取 VEC3 并转换为 Float32Array */
    public readVec3(index: number): Float32Array {
        const accessor = this.getAccessor(index);
        if (accessor.type !== GLTF_ACCESSOR_TYPE.VEC3) {
            fail(`accessor[${index}] 类型为 ${accessor.type}，不是 VEC3`);
        }
        return this.readAsFloat32(index);
    }

    /** 读取 VEC4 并转换为 Float32Array */
    public readVec4(index: number): Float32Array {
        const accessor = this.getAccessor(index);
        if (accessor.type !== GLTF_ACCESSOR_TYPE.VEC4) {
            fail(`accessor[${index}] 类型为 ${accessor.type}，不是 VEC4`);
        }
        return this.readAsFloat32(index);
    }

    /** 读取 MAT4 并转换为 Float32Array（列主序） */
    public readMat4(index: number): Float32Array {
        const accessor = this.getAccessor(index);
        if (accessor.type !== GLTF_ACCESSOR_TYPE.MAT4) {
            fail(`accessor[${index}] 类型为 ${accessor.type}，不是 MAT4`);
        }
        return this.readAsFloat32(index);
    }

    /** 读取索引，自动选择 Uint16Array 或 Uint32Array */
    public readIndices(index: number): Uint16Array | Uint32Array {
        const accessor = this.getAccessor(index);
        if (
            accessor.componentType !== GLTF_COMPONENT_TYPE.UNSIGNED_BYTE &&
            accessor.componentType !== GLTF_COMPONENT_TYPE.UNSIGNED_SHORT &&
            accessor.componentType !== GLTF_COMPONENT_TYPE.UNSIGNED_INT
        ) {
            fail(`accessor[${index}] 不能作为索引，componentType=${accessor.componentType}`);
        }

        const values = this.readAsUint32(index);
        let max = 0;
        for (let i = 0; i < values.length; i++) {
            if (values[i] > max) max = values[i];
        }

        if (max <= 65535) {
            return new Uint16Array(values);
        }
        return values;
    }

    /** 清空全部缓存 */
    public clearCache(): void {
        this._dataCache.clear();
        this._floatCache.clear();
        this._uintCache.clear();
    }


    private _getAccessorData(index: number): GltfAccessorData {
        const cached = this._dataCache.get(index);
        if (cached) return cached;

        const data = this._buildAccessorData(index);
        if (this._cacheEnabled) this._dataCache.set(index, data);
        return data;
    }

    private _buildAccessorData(index: number): GltfAccessorData {
        const accessor = this.getAccessor(index);
        if (!Number.isInteger(accessor.count) || accessor.count < 0) {
            fail(`accessor[${index}] count 无效: ${accessor.count}`);
        }

        const components = getTypeComponents(accessor.type);
        const componentSize = getComponentByteSize(accessor.componentType);
        const elementSize = getElementByteLength(accessor.type, componentSize);
        const raw = createRawArray(accessor.componentType, accessor.count * components);

        const data: GltfAccessorData = {
            index,
            accessor,
            raw,
            components,
            componentSize,
            elementSize,
        };

        if (accessor.bufferView != null) {
            this._readAccessorBase(data);
        }
        if (accessor.sparse) {
            this._applySparse(data);
        }
        return data;
    }

    private _readAccessorBase(data: GltfAccessorData): void {
        const accessor = data.accessor;
        const bufferViewIndex = accessor.bufferView!;
        const bufferView = this._getBufferView(bufferViewIndex);
        const buffer = this._getBuffer(bufferView.buffer, `bufferView[${bufferViewIndex}]`);
        this._validateBufferView(bufferView, buffer, bufferViewIndex);

        const stride = bufferView.byteStride ?? data.elementSize;
        if (stride < data.elementSize) {
            fail(
                `accessor[${data.index}] 的 byteStride=${stride} ` +
                `小于元素大小 ${data.elementSize}`
            );
        }

        const baseOffset = (bufferView.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
        if (accessor.count === 0) return;

        const lastByte = baseOffset + (accessor.count - 1) * stride + data.elementSize;
        if (lastByte > buffer.byteLength) {
            fail(`accessor 数据越界: 需要 ${lastByte} 字节，buffer 只有 ${buffer.byteLength} 字节`);
        }

        const view = new DataView(buffer);
        const components = data.components;
        const componentType = accessor.componentType;

        for (let element = 0; element < accessor.count; element++) {
            const elementOffset = baseOffset + element * stride;
            for (let component = 0; component < components; component++) {
                const componentOffset = getComponentOffsetInElement(
                    accessor.type,
                    component,
                    data.componentSize
                );
                const value = readComponent(
                    view,
                    elementOffset + componentOffset,
                    componentType
                );
                setRawValue(data.raw, element * components + component, value);
            }
        }
    }


    private _applySparse(data: GltfAccessorData): void {
        const sparse = data.accessor.sparse!;
        if (!Number.isInteger(sparse.count) || sparse.count < 0 || sparse.count > data.accessor.count) {
            fail(`accessor[${data.index}] 的 sparse.count 无效: ${sparse.count}`);
        }
        if (sparse.count === 0) return;

        const sparseIndices = this._readSparseIndices(sparse.indices, sparse.count, data.index);
        const valuesViewIndex = sparse.values.bufferView;
        const valuesView = this._getBufferView(valuesViewIndex);
        const valuesBuffer = this._getBuffer(
            valuesView.buffer,
            `sparse.values.bufferView[${valuesViewIndex}]`
        );
        this._validateBufferView(valuesView, valuesBuffer, valuesViewIndex);

        const valuesBase = (valuesView.byteOffset ?? 0) + (sparse.values.byteOffset ?? 0);
        const valuesByteLength = sparse.count * data.elementSize;
        if (valuesBase + valuesByteLength > valuesBuffer.byteLength) {
            fail(`accessor[${data.index}] 的 sparse.values 越界`);
        }

        const valuesDataView = new DataView(valuesBuffer);
        const components = data.components;
        const componentType = data.accessor.componentType;

        for (let i = 0; i < sparse.count; i++) {
            const targetElement = sparseIndices[i];
            if (targetElement >= data.accessor.count) {
                fail(
                    `accessor[${data.index}] 的 sparse 索引 ${targetElement} ` +
                    `超过 count ${data.accessor.count}`
                );
            }

            const elementBase = valuesBase + i * data.elementSize;
            for (let component = 0; component < components; component++) {
                const componentOffset = getComponentOffsetInElement(
                    data.accessor.type,
                    component,
                    data.componentSize
                );
                const value = readComponent(
                    valuesDataView,
                    elementBase + componentOffset,
                    componentType
                );
                setRawValue(data.raw, targetElement * components + component, value);
            }
        }
    }

    private _readSparseIndices(
        info: GltfAccessorSparseIndices,
        count: number,
        accessorIndex: number
    ): Uint32Array {
        const componentType = info.componentType;
        if (
            componentType !== GLTF_COMPONENT_TYPE.UNSIGNED_BYTE &&
            componentType !== GLTF_COMPONENT_TYPE.UNSIGNED_SHORT &&
            componentType !== GLTF_COMPONENT_TYPE.UNSIGNED_INT
        ) {
            fail(`accessor[${accessorIndex}] 的 sparse.indices.componentType 无效: ${componentType}`);
        }

        const componentSize = getComponentByteSize(componentType);
        const viewIndex = info.bufferView;
        const bufferView = this._getBufferView(viewIndex);
        const buffer = this._getBuffer(bufferView.buffer, `sparse.indices.bufferView[${viewIndex}]`);
        this._validateBufferView(bufferView, buffer, viewIndex);

        const baseOffset = (bufferView.byteOffset ?? 0) + (info.byteOffset ?? 0);
        if (baseOffset + count * componentSize > buffer.byteLength) {
            fail(`accessor[${accessorIndex}] 的 sparse.indices 越界`);
        }

        const view = new DataView(buffer);
        const indices = new Uint32Array(count);
        for (let i = 0; i < count; i++) {
            indices[i] = readComponent(view, baseOffset + i * componentSize, componentType);
        }
        return indices;
    }

    private _getBufferView(index: number) {
        const bufferView = this._json.bufferViews?.[index];
        if (!bufferView) fail(`bufferView[${index}] 不存在`);
        return bufferView;
    }

    private _getBuffer(index: number, owner: string): ArrayBuffer {
        const buffer = this._buffers[index];
        if (!buffer) fail(`${owner} 引用了不存在的 buffer[${index}]`);
        return buffer;
    }

    private _validateBufferView(
        bufferView: { byteOffset?: number; byteLength: number },
        buffer: ArrayBuffer,
        index: number
    ): void {
        const start = bufferView.byteOffset ?? 0;
        const end = start + bufferView.byteLength;
        if (start < 0 || bufferView.byteLength < 0 || end > buffer.byteLength) {
            fail(
                `bufferView[${index}] 越界: offset=${start}, length=${bufferView.byteLength}, ` +
                `bufferLength=${buffer.byteLength}`
            );
        }
    }
}

