import { GLTF_PRIMITIVE_MODE } from './gltf-types';

const EPSILON = 1e-12;

/** 根据三角形索引计算顶点法线（面积加权并归一化） */
export function computeNormals(
    positions: Float32Array,
    indices: Uint16Array | Uint32Array,
    vertexCount: number
): Float32Array {
    const normals = new Float32Array(vertexCount * 3);

    for (let i = 0; i + 2 < indices.length; i += 3) {
        const i0 = indices[i];
        const i1 = indices[i + 1];
        const i2 = indices[i + 2];

        const p0x = positions[i0 * 3];
        const p0y = positions[i0 * 3 + 1];
        const p0z = positions[i0 * 3 + 2];
        const p1x = positions[i1 * 3];
        const p1y = positions[i1 * 3 + 1];
        const p1z = positions[i1 * 3 + 2];
        const p2x = positions[i2 * 3];
        const p2y = positions[i2 * 3 + 1];
        const p2z = positions[i2 * 3 + 2];

        const e1x = p1x - p0x;
        const e1y = p1y - p0y;
        const e1z = p1z - p0z;
        const e2x = p2x - p0x;
        const e2y = p2y - p0y;
        const e2z = p2z - p0z;

        const nx = e1y * e2z - e1z * e2y;
        const ny = e1z * e2x - e1x * e2z;
        const nz = e1x * e2y - e1y * e2x;

        normals[i0 * 3] += nx;
        normals[i0 * 3 + 1] += ny;
        normals[i0 * 3 + 2] += nz;

        normals[i1 * 3] += nx;
        normals[i1 * 3 + 1] += ny;
        normals[i1 * 3 + 2] += nz;

        normals[i2 * 3] += nx;
        normals[i2 * 3 + 1] += ny;
        normals[i2 * 3 + 2] += nz;
    }

    for (let i = 0; i < vertexCount; i++) {
        const offset = i * 3;
        const x = normals[offset];
        const y = normals[offset + 1];
        const z = normals[offset + 2];
        const length = Math.hypot(x, y, z);

        if (length > EPSILON) {
            normals[offset] = x / length;
            normals[offset + 1] = y / length;
            normals[offset + 2] = z / length;
        } else {
            normals[offset] = 0;
            normals[offset + 1] = 0;
            normals[offset + 2] = 1;
        }
    }

    return normals;
}

function trimToTriangleCount(
    indices: Uint16Array | Uint32Array
): Uint16Array | Uint32Array {
    const count = Math.floor(indices.length / 3) * 3;
    if (count === indices.length) return indices;

    const out = indices instanceof Uint16Array
        ? new Uint16Array(count)
        : new Uint32Array(count);
    for (let i = 0; i < count; i++) {
        out[i] = indices[i];
    }
    return out;
}

/**
 * 将 glTF primitive 拓扑转换为三角形列表。
 * 不支持的点/线拓扑返回 null。
 */
export function convertToTriangleList(
    indices: Uint16Array | Uint32Array,
    mode: GLTF_PRIMITIVE_MODE
): Uint16Array | Uint32Array | null {
    switch (mode) {
        case GLTF_PRIMITIVE_MODE.TRIANGLES:
            return trimToTriangleCount(indices);

        case GLTF_PRIMITIVE_MODE.TRIANGLE_STRIP:
        case GLTF_PRIMITIVE_MODE.TRIANGLE_FAN: {
            const triangleCount = Math.max(0, indices.length - 2);
            const out = new Uint32Array(triangleCount * 3);
            let writeIndex = 0;

            if (mode === GLTF_PRIMITIVE_MODE.TRIANGLE_STRIP) {
                for (let i = 0; i + 2 < indices.length; i++) {
                    if ((i & 1) === 0) {
                        out[writeIndex++] = indices[i];
                        out[writeIndex++] = indices[i + 1];
                        out[writeIndex++] = indices[i + 2];
                    } else {
                        out[writeIndex++] = indices[i + 1];
                        out[writeIndex++] = indices[i];
                        out[writeIndex++] = indices[i + 2];
                    }
                }
            } else {
                const root = indices[0];
                for (let i = 1; i + 1 < indices.length; i++) {
                    out[writeIndex++] = root;
                    out[writeIndex++] = indices[i];
                    out[writeIndex++] = indices[i + 1];
                }
            }

            let maxIndex = 0;
            for (let i = 0; i < out.length; i++) {
                if (out[i] > maxIndex) maxIndex = out[i];
            }
            return maxIndex <= 65535
                ? new Uint16Array(out)
                : out;
        }

        default:
            return null;
    }
}

/** 归一化后的关节权重结果。 */
export interface NormalizedJointWeightsResult {
    boneIndices: Uint8Array | Uint16Array;
    boneWeights: Float32Array;
    maxJointIndex: number;
    /** 权重全为 0 或无有效关节、已回退到单关节的顶点数 */
    fallbackVertexCount: number;
    /** 被丢弃的无效影响数量 */
    droppedInfluenceCount: number;
}

/**
 * 归一化 4 骨骼权重，并可通过 jointRemap 重映射骨骼索引。
 * jointRemap[oldIndex] < 0 表示该骨骼已被裁剪，对应权重会被丢弃。
 */
export function normalizeJointWeights(
    rawJoints: Uint32Array,
    rawWeights: Float32Array,
    vertexCount: number,
    jointRemap: Int32Array | null = null
): NormalizedJointWeightsResult {
    const expectedLength = vertexCount * 4;
    if (rawJoints.length < expectedLength || rawWeights.length < expectedLength) {
        throw new Error(
            `[GltfGeometry] 骨骼顶点数据长度不足: 需要 ${expectedLength}，` +
            `joints=${rawJoints.length}, weights=${rawWeights.length}`
        );
    }

    const joints = new Uint32Array(expectedLength);
    const weights = new Float32Array(expectedLength);
    let maxJointIndex = 0;
    let fallbackVertexCount = 0;
    let droppedInfluenceCount = 0;

    for (let vertex = 0; vertex < vertexCount; vertex++) {
        const base = vertex * 4;
        let sum = 0;
        let firstValidJoint = -1;

        for (let influence = 0; influence < 4; influence++) {
            const oldJoint = rawJoints[base + influence];
            const sourceWeight = rawWeights[base + influence];
            const mappedJoint = jointRemap
                ? (oldJoint < jointRemap.length ? jointRemap[oldJoint] : -1)
                : oldJoint;
            const weight = sourceWeight > 0 ? sourceWeight : 0;

            if (mappedJoint < 0 || mappedJoint > 65535) {
                if (weight > 0) droppedInfluenceCount++;
                joints[base + influence] = 0;
                weights[base + influence] = 0;
                continue;
            }

            if (firstValidJoint < 0) firstValidJoint = mappedJoint;

            if (weight <= 0) {
                joints[base + influence] = 0;
                weights[base + influence] = 0;
                continue;
            }

            joints[base + influence] = mappedJoint;
            weights[base + influence] = weight;
            sum += weight;
            if (mappedJoint > maxJointIndex) maxJointIndex = mappedJoint;
        }

        if (sum <= EPSILON) {
            fallbackVertexCount++;
            const fallbackJoint = firstValidJoint >= 0 ? firstValidJoint : 0;
            joints[base] = fallbackJoint;
            weights[base] = 1;
            weights[base + 1] = 0;
            weights[base + 2] = 0;
            weights[base + 3] = 0;
            if (fallbackJoint > maxJointIndex) maxJointIndex = fallbackJoint;
            continue;
        }

        const inverseSum = 1 / sum;
        for (let influence = 0; influence < 4; influence++) {
            weights[base + influence] *= inverseSum;
        }
    }

    const boneIndices = maxJointIndex <= 255
        ? new Uint8Array(joints)
        : new Uint16Array(joints);

    return {
        boneIndices,
        boneWeights: weights,
        maxJointIndex,
        fallbackVertexCount,
        droppedInfluenceCount,
    };
}

