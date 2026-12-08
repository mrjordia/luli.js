import { MAX_BONES } from '../../../constant';
import { Bone } from '../../../animation/bone';
import { Skeleton } from '../../../animation/skeleton';
import { Matrix44 } from '../../../math/matrix44';
import { Quaternion } from '../../../math/quaternion';
import { Vector3 } from '../../../math/vector3';
import * as Algebra from '../../../math/algebra';
import { GltfAccessorReader } from './gltf-accessor';
import { GLTF_ACCESSOR_TYPE, GltfNode, GltfRoot, GltfSkin } from './gltf-types';

/** glTF 骨骼构建选项。 */
export interface GltfSkeletonBuildOptions {
    /** 最大骨骼数量，默认 MAX_BONES；内部不会超过 MAX_BONES */
    maxBones?: number;
    /**
     * 蒙皮网格对应的 glTF node 索引。
     * 用于把骨骼调色板转换到网格节点空间；不传时自动查找第一个使用该 skin 的 node。
     * 传 -1 表示不进行网格节点空间补正。
     */
    meshNodeIndex?: number;
}

/** glTF 骨骼构建结果。 */
export interface GltfSkeletonBuildResult {
    skinIndex: number;
    skeleton: Skeleton;
    /** skin.joints 原索引 -> Skeleton.bones 新索引，-1 表示被裁剪/无效 */
    jointRemap: Int32Array;
    /** glTF node 索引 -> 骨骼新索引 */
    nodeToBone: Map<number, number>;
    /** 骨骼新索引 -> glTF node 索引 */
    boneNodeIndices: number[];
    /** 用于确定骨骼空间的蒙皮网格 node 索引，-1 表示未指定 */
    meshNodeIndex: number;
    originalBoneCount: number;
    keptBoneCount: number;
    truncated: boolean;
}

function fail(message: string): never {
    throw new Error(`[GltfSkeletonBuilder] ${message}`);
}

/**
 * glTF skin -> Skeleton 构建器。
 * 负责读取 joints / inverseBindMatrices、建立骨骼父子关系、
 * 根据 MAX_BONES 裁剪并生成关节索引重映射。
 */
export class GltfSkeletonBuilder {
    private readonly _json: GltfRoot;
    private readonly _reader: GltfAccessorReader;
    private readonly _defaultOptions: GltfSkeletonBuildOptions;
    private _parentByNode: Map<number, number> | null = null;
    private readonly _worldMatrixCache = new Map<number, Matrix44>();

    constructor(
        json: GltfRoot,
        buffers: ArrayBuffer[],
        options: GltfSkeletonBuildOptions = {},
        reader?: GltfAccessorReader
    ) {
        this._json = json;
        this._defaultOptions = options;
        this._reader = reader ?? new GltfAccessorReader(json, buffers);
    }

    public get reader(): GltfAccessorReader {
        return this._reader;
    }

    /** 构建指定 skin */
    public build(
        skinIndex: number,
        options: GltfSkeletonBuildOptions = {}
    ): GltfSkeletonBuildResult {
        const merged = { ...this._defaultOptions, ...options };
        const skin = this._json.skins?.[skinIndex];
        if (!skin) fail(`skins[${skinIndex}] 不存在`);

        const nodes = this._json.nodes ?? [];
        const joints = skin.joints ?? [];
        if (nodes.length === 0) fail('glTF 没有 nodes，无法构建 Skeleton');
        if (joints.length === 0) {
            this._warn(`skin[${skinIndex}] 没有 joints，返回空骨架`);
            return {
                skinIndex,
                skeleton: new Skeleton(),
                jointRemap: new Int32Array(0),
                nodeToBone: new Map(),
                boneNodeIndices: [],
                meshNodeIndex: -1,
                originalBoneCount: 0,
                keptBoneCount: 0,
                truncated: false,
            };
        }

        const maxBones = this._resolveMaxBones(merged.maxBones);
        const parentByNode = this._getParentMap();
        const jointIndexByNode = this._buildJointNodeMap(joints, nodes.length, skinIndex);
        const parentJointByOld = this._buildParentJointTable(
            joints,
            jointIndexByNode,
            parentByNode,
            nodes.length
        );

        const validOldIndices: number[] = [];
        for (let old = 0; old < joints.length; old++) {
            if (jointIndexByNode.get(joints[old]) === old) {
                validOldIndices.push(old);
            }
        }

        const { keepOrder, jointRemap, truncated } = this._selectBones(
            joints,
            validOldIndices,
            parentJointByOld,
            skin,
            maxBones,
            skinIndex
        );

        const skeleton = this._buildBones(
            skinIndex,
            skin,
            joints,
            keepOrder,
            jointRemap,
            parentJointByOld,
            nodes
        );

        const meshNodeIndex = this._resolveMeshNodeIndex(skinIndex, merged.meshNodeIndex);
        const effectiveMeshNodeIndex = this._buildRootParentMatrices(skeleton, meshNodeIndex);

        const nodeToBone = new Map<number, number>();
        const boneNodeIndices: number[] = [];
        for (let i = 0; i < skeleton.bones.length; i++) {
            const bone = skeleton.bones[i];
            boneNodeIndices.push(bone.nodeIndex);
            if (bone.nodeIndex >= 0) nodeToBone.set(bone.nodeIndex, i);
        }

        return {
            skinIndex,
            skeleton,
            jointRemap,
            nodeToBone,
            boneNodeIndices,
            meshNodeIndex: effectiveMeshNodeIndex,
            originalBoneCount: joints.length,
            keptBoneCount: skeleton.bones.length,
            truncated,
        };
    }

    /** 构建全部 skin */
    public buildAll(options: GltfSkeletonBuildOptions = {}): GltfSkeletonBuildResult[] {
        const skins = this._json.skins ?? [];
        const results: GltfSkeletonBuildResult[] = [];
        for (let i = 0; i < skins.length; i++) {
            try {
                results.push(this.build(i, options));
            } catch (error) {
                this._warn(`构建 skin[${i}] 失败: ${(error as Error).message}`);
            }
        }
        return results;
    }

    private _resolveMaxBones(value?: number): number {
        const requested = value ?? MAX_BONES;
        if (!Number.isFinite(requested)) return MAX_BONES;
        return Math.min(MAX_BONES, Math.max(1, Math.floor(requested)));
    }

    private _getParentMap(): Map<number, number> {
        if (this._parentByNode) return this._parentByNode;

        const parentByNode = new Map<number, number>();
        const nodes = this._json.nodes ?? [];

        for (let parentIndex = 0; parentIndex < nodes.length; parentIndex++) {
            const children = nodes[parentIndex].children ?? [];
            for (const childIndex of children) {
                if (!Number.isInteger(childIndex) || childIndex < 0 || childIndex >= nodes.length) {
                    this._warn(`node[${parentIndex}] 的 child ${childIndex} 无效，已忽略`);
                    continue;
                }
                if (parentByNode.has(childIndex)) {
                    this._warn(`node[${childIndex}] 存在多个父节点，使用最先出现的父节点`);
                    continue;
                }
                parentByNode.set(childIndex, parentIndex);
            }
        }

        this._parentByNode = parentByNode;
        return parentByNode;
    }

    private _getParent(nodeIndex: number): number {
        return this._getParentMap().get(nodeIndex) ?? -1;
    }

    private _buildJointNodeMap(
        joints: number[],
        nodeCount: number,
        skinIndex: number
    ): Map<number, number> {
        const jointIndexByNode = new Map<number, number>();

        for (let oldIndex = 0; oldIndex < joints.length; oldIndex++) {
            const nodeIndex = joints[oldIndex];
            if (!Number.isInteger(nodeIndex) || nodeIndex < 0 || nodeIndex >= nodeCount) {
                this._warn(`skin[${skinIndex}].joints[${oldIndex}] 的 node ${nodeIndex} 无效`);
                continue;
            }
            if (jointIndexByNode.has(nodeIndex)) {
                this._warn(
                    `skin[${skinIndex}] 的 joints 重复引用 node[${nodeIndex}]，` +
                    '仅第一个索引有效'
                );
                continue;
            }
            jointIndexByNode.set(nodeIndex, oldIndex);
        }

        return jointIndexByNode;
    }

    private _buildParentJointTable(
        joints: number[],
        jointIndexByNode: Map<number, number>,
        parentByNode: Map<number, number>,
        nodeCount: number
    ): Int32Array {
        const parentJointByOld = new Int32Array(joints.length).fill(-1);

        for (let oldIndex = 0; oldIndex < joints.length; oldIndex++) {
            const nodeIndex = joints[oldIndex];
            if (jointIndexByNode.get(nodeIndex) !== oldIndex) continue;

            let parentNode = parentByNode.get(nodeIndex) ?? -1;
            const visited = new Set<number>();
            let guard = 0;

            while (
                parentNode >= 0 &&
                parentNode < nodeCount &&
                !visited.has(parentNode) &&
                guard++ < nodeCount
            ) {
                visited.add(parentNode);
                const parentJoint = jointIndexByNode.get(parentNode);
                if (parentJoint !== undefined) {
                    parentJointByOld[oldIndex] = parentJoint;
                    break;
                }
                parentNode = parentByNode.get(parentNode) ?? -1;
            }
        }

        return parentJointByOld;
    }


    private _selectBones(
        joints: number[],
        validOldIndices: number[],
        parentJointByOld: Int32Array,
        skin: GltfSkin,
        maxBones: number,
        skinIndex: number
    ): {
        keepOrder: number[];
        jointRemap: Int32Array;
        truncated: boolean;
    } {
        const jointRemap = new Int32Array(joints.length).fill(-1);
        const keepOrder: number[] = [];
        const validSet = new Set(validOldIndices);
        const truncated = validOldIndices.length > maxBones;

        if (!truncated) {
            keepOrder.push(...validOldIndices);
        } else {
            const childrenByOld = new Map<number, number[]>();
            const roots: number[] = [];

            for (const oldIndex of validOldIndices) {
                const parentOld = parentJointByOld[oldIndex];
                if (parentOld >= 0 && validSet.has(parentOld)) {
                    let children = childrenByOld.get(parentOld);
                    if (!children) {
                        children = [];
                        childrenByOld.set(parentOld, children);
                    }
                    children.push(oldIndex);
                } else {
                    roots.push(oldIndex);
                }
            }

            const skeletonOldIndex = skin.skeleton !== undefined
                ? joints.findIndex(node => node === skin.skeleton)
                : -1;
            const orderedRoots = roots.slice().sort((a, b) => a - b);
            if (skeletonOldIndex >= 0 && validSet.has(skeletonOldIndex)) {
                const index = orderedRoots.indexOf(skeletonOldIndex);
                if (index > 0) {
                    orderedRoots.splice(index, 1);
                    orderedRoots.unshift(skeletonOldIndex);
                }
            }

            const starts = orderedRoots.length > 0 ? orderedRoots : validOldIndices;
            const queued = new Set<number>();
            const queue: number[] = [];

            for (const start of starts) {
                if (!queued.has(start)) {
                    queued.add(start);
                    queue.push(start);
                }
            }

            const selected = new Set<number>();
            let head = 0;
            while (head < queue.length && keepOrder.length < maxBones) {
                const oldIndex = queue[head++];
                keepOrder.push(oldIndex);
                selected.add(oldIndex);

                const children = childrenByOld.get(oldIndex) ?? [];
                for (const child of children) {
                    if (!queued.has(child)) {
                        queued.add(child);
                        queue.push(child);
                    }
                }
            }

            // 环形/孤立节点兜底，保证仍能尽量填满可用骨骼槽位
            if (keepOrder.length < maxBones) {
                for (const oldIndex of validOldIndices) {
                    if (selected.has(oldIndex)) continue;
                    keepOrder.push(oldIndex);
                    selected.add(oldIndex);
                    if (keepOrder.length >= maxBones) break;
                }
            }

            this._warn(
                `skin[${skinIndex}] 骨骼数 ${validOldIndices.length} 超过限制 ${maxBones}，` +
                `已保留 ${keepOrder.length} 根骨骼并重映射关节索引`
            );
        }

        for (let newIndex = 0; newIndex < keepOrder.length; newIndex++) {
            jointRemap[keepOrder[newIndex]] = newIndex;
        }

        return { keepOrder, jointRemap, truncated };
    }


    private _buildBones(
        skinIndex: number,
        skin: GltfSkin,
        joints: number[],
        keepOrder: number[],
        jointRemap: Int32Array,
        parentJointByOld: Int32Array,
        nodes: GltfNode[]
    ): Skeleton {
        const skeleton = new Skeleton();
        const inverseBindData = this._readInverseBindMatrices(skinIndex, skin, joints.length);

        for (let newIndex = 0; newIndex < keepOrder.length; newIndex++) {
            const oldIndex = keepOrder[newIndex];
            const nodeIndex = joints[oldIndex];
            const node = nodes[nodeIndex];
            if (!node) {
                this._warn(`skin[${skinIndex}] 的骨骼 node[${nodeIndex}] 不存在，已跳过`);
                continue;
            }

            const parentOld = parentJointByOld[oldIndex];
            let parentNew = parentOld >= 0 ? jointRemap[parentOld] : -1;
            if (parentOld >= 0 && parentNew < 0) {
                this._warn(
                    `skin[${skinIndex}] 骨骼 ${node.name ?? oldIndex} 的父骨骼已被裁剪，` +
                    '已作为根骨骼处理'
                );
                parentNew = -1;
            }

            const bone = new Bone(
                newIndex,
                node.name ?? `bone_${oldIndex}`,
                parentNew,
                nodeIndex
            );
            this._applyBindTransform(bone, node);

            if (inverseBindData && (oldIndex + 1) * 16 <= inverseBindData.length) {
                const offset = oldIndex * 16;
                bone.inverseBindMatrix.elements.set(
                    inverseBindData.subarray(offset, offset + 16)
                );
            }

            skeleton.addBone(bone);
        }

        skeleton.rootBoneIndex = skeleton.bones.findIndex(bone => bone.parentIndex === -1);
        return skeleton;
    }

    private _readInverseBindMatrices(
        skinIndex: number,
        skin: GltfSkin,
        jointCount: number
    ): Float32Array | null {
        const accessorIndex = skin.inverseBindMatrices;
        if (accessorIndex === undefined) {
            this._warn(`skin[${skinIndex}] 缺少 inverseBindMatrices，使用单位矩阵`);
            return null;
        }

        try {
            const accessor = this._reader.getAccessor(accessorIndex);
            if (accessor.type !== GLTF_ACCESSOR_TYPE.MAT4) {
                this._warn(
                    `skin[${skinIndex}].inverseBindMatrices 类型为 ${accessor.type}，` +
                    '应为 MAT4，使用单位矩阵'
                );
                return null;
            }
            const data = this._reader.readMat4(accessorIndex);
            if (accessor.count < jointCount) {
                this._warn(
                    `skin[${skinIndex}].inverseBindMatrices 数量 ${accessor.count} ` +
                    `小于骨骼数 ${jointCount}，缺失项使用单位矩阵`
                );
            }
            return data;
        } catch (error) {
            this._warn(
                `skin[${skinIndex}] 读取 inverseBindMatrices 失败: ` +
                `${(error as Error).message}，使用单位矩阵`
            );
            return null;
        }
    }

    private _applyBindTransform(bone: Bone, node: GltfNode): void {
        const scale = new Vector3(1, 1, 1);
        const rotation = new Quaternion(0, 0, 0, 1);
        const position = new Vector3(0, 0, 0);

        if (node.matrix) {
            if (node.matrix.length === 16) {
                const matrix = new Matrix44();
                matrix.elements.set(node.matrix);
                Algebra.DecomposeMat44(matrix, scale, rotation, position);
            } else {
                this._warn(
                    `node[${node.name ?? bone.nodeIndex}] 的 matrix 长度不是 16，` +
                    '将使用 TRS'
                );
            }
        }

        if (!node.matrix || node.matrix.length !== 16) {
            const translation = node.translation;
            if (translation && translation.length >= 3) {
                position.set(translation[0], translation[1], translation[2]);
            }
            const rotationValues = node.rotation;
            if (rotationValues && rotationValues.length >= 4) {
                rotation.set(
                    rotationValues[0],
                    rotationValues[1],
                    rotationValues[2],
                    rotationValues[3]
                );
            }
            const scaleValues = node.scale;
            if (scaleValues && scaleValues.length >= 3) {
                scale.set(scaleValues[0], scaleValues[1], scaleValues[2]);
            }
        }

        Algebra.Copy(position, bone.bindPosition);
        Algebra.Copy(rotation, bone.bindRotation);
        Algebra.Copy(scale, bone.bindScale);
    }


    private _buildRootParentMatrices(skeleton: Skeleton, meshNodeIndex: number): number {
        const matrices = skeleton.bones.map(() => new Matrix44());
        skeleton.rootParentMatrices = matrices;

        let effectiveMeshNodeIndex = meshNodeIndex;
        let meshWorld: Matrix44 | null = null;
        let inverseMeshWorld: Matrix44 | null = null;

        if (effectiveMeshNodeIndex >= 0) {
            try {
                meshWorld = this._getNodeWorldMatrix(effectiveMeshNodeIndex);
                inverseMeshWorld = Algebra.InvertAffine(meshWorld, new Matrix44());
            } catch (error) {
                this._warn(
                    `网格 node[${effectiveMeshNodeIndex}] 世界矩阵计算失败: ` +
                    `${(error as Error).message}，跳过网格空间补正`
                );
                effectiveMeshNodeIndex = -1;
            }
        }

        for (let i = 0; i < skeleton.bones.length; i++) {
            const bone = skeleton.bones[i];
            if (bone.parentIndex !== -1) continue;

            const parentNode = this._getParent(bone.nodeIndex);
            let parentWorld = new Matrix44();

            if (parentNode >= 0) {
                try {
                    parentWorld = this._getNodeWorldMatrix(parentNode);
                } catch (error) {
                    this._warn(
                        `根骨骼 ${bone.name} 的父 node[${parentNode}] 世界矩阵计算失败: ` +
                        `${(error as Error).message}`
                    );
                    parentWorld = new Matrix44();
                }
            }

            if (inverseMeshWorld) {
                Algebra.MultiplyMat44(inverseMeshWorld, parentWorld, matrices[i]);
            } else {
                Algebra.Copy(parentWorld, matrices[i]);
            }
        }

        return effectiveMeshNodeIndex;
    }

    private _getNodeLocalMatrix(nodeIndex: number): Matrix44 {
        const node = this._json.nodes?.[nodeIndex];
        if (!node) fail(`node[${nodeIndex}] 不存在`);

        const matrix = new Matrix44();
        if (node.matrix) {
            if (node.matrix.length === 16) {
                matrix.elements.set(node.matrix);
                return matrix;
            }
            this._warn(`node[${nodeIndex}] 的 matrix 长度不是 16，将使用 TRS`);
        }

        const translation = node.translation;
        const position = new Vector3(
            translation?.[0] ?? 0,
            translation?.[1] ?? 0,
            translation?.[2] ?? 0
        );
        const rotationValues = node.rotation;
        const rotation = rotationValues && rotationValues.length >= 4
            ? new Quaternion(
                rotationValues[0],
                rotationValues[1],
                rotationValues[2],
                rotationValues[3]
            )
            : new Quaternion(0, 0, 0, 1);
        const scaleValues = node.scale;
        const scale = new Vector3(
            scaleValues?.[0] ?? 1,
            scaleValues?.[1] ?? 1,
            scaleValues?.[2] ?? 1
        );

        Algebra.ComposeMat44(scale, rotation, position, matrix);
        return matrix;
    }

    private _getNodeWorldMatrix(
        nodeIndex: number,
        visiting: Set<number> = new Set<number>()
    ): Matrix44 {
        const cached = this._worldMatrixCache.get(nodeIndex);
        if (cached) return cached;

        const node = this._json.nodes?.[nodeIndex];
        if (!node) fail(`node[${nodeIndex}] 不存在`);
        if (visiting.has(nodeIndex)) fail(`node 层级存在循环引用: node[${nodeIndex}]`);

        visiting.add(nodeIndex);
        const local = this._getNodeLocalMatrix(nodeIndex);
        const parentIndex = this._getParent(nodeIndex);
        const world = new Matrix44();

        if (parentIndex >= 0) {
            const parentWorld = this._getNodeWorldMatrix(parentIndex, visiting);
            Algebra.MultiplyMat44(parentWorld, local, world);
        } else {
            Algebra.Copy(local, world);
        }

        visiting.delete(nodeIndex);
        this._worldMatrixCache.set(nodeIndex, world);
        return world;
    }

    private _resolveMeshNodeIndex(
        skinIndex: number,
        meshNodeIndex?: number
    ): number {
        if (meshNodeIndex !== undefined) return meshNodeIndex;

        const nodes = this._json.nodes ?? [];
        return nodes.findIndex(node => node.skin === skinIndex);
    }

    private _warn(message: string): void {
        console.warn(`[GltfSkeletonBuilder] ${message}`);
    }
}

