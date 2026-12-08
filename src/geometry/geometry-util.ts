import { EPSILON } from "../math/algebra";

/**
 * 由位置 / UV / 索引计算每顶点切线（带符号的 vec4 切线，供法线贴图使用）。
 * @param positions 顶点位置（xyz）
 * @param uvs 顶点 UV（uv）
 * @param indices 三角形索引
 * @param vertexCount 顶点数
 * @param out 输出切线缓冲（每顶点 4 个 float：xyz + handedness）
 * @group 几何
 */
export function ComputeMeshTangents(
    positions: Float32Array,
    uvs: Float32Array,
    indices: Uint16Array | Uint32Array,
    vertexCount: number,
    out: Float32Array
): void {
    const tanA = new Float32Array(vertexCount * 4);
    const tanB = new Float32Array(vertexCount * 4);

    for (let i = 0; i < indices.length; i += 3) {
        const i0 = indices[i];
        const i1 = indices[i + 1];
        const i2 = indices[i + 2];

        const p0 = [positions[i0 * 3], positions[i0 * 3 + 1], positions[i0 * 3 + 2]];
        const p1 = [positions[i1 * 3], positions[i1 * 3 + 1], positions[i1 * 3 + 2]];
        const p2 = [positions[i2 * 3], positions[i2 * 3 + 1], positions[i2 * 3 + 2]];
        
        const uv0 = [uvs[i0 * 2], uvs[i0 * 2 + 1]];
        const uv1 = [uvs[i1 * 2], uvs[i1 * 2 + 1]];
        const uv2 = [uvs[i2 * 2], uvs[i2 * 2 + 1]]; // ✔修复+2→+1

        const e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
        const e2 = [p2[0] - p0[0], p2[1] - p0[0], p2[2] - p0[2]];
        
        const du1 = uv1[0] - uv0[0];
        const dv1 = uv1[1] - uv0[1];
        const du2 = uv2[0] - uv0[0];
        const dv2 = uv2[1] - uv0[1];

        const det = du1 * dv2 - dv1 * du2;
        const invDet = Math.abs(det) < EPSILON ? 1.0 : 1 / det;

        const tX = (dv2 * e1[0] - dv1 * e2[0]) * invDet;
        const tY = (dv2 * e1[1] - dv1 * e2[1]) * invDet;
        const tZ = (dv2 * e1[2] - dv1 * e2[2]) * invDet;
        const bX = (du1 * e2[0] - du2 * e1[0]) * invDet;
        const bY = (du1 * e2[1] - du2 * e1[1]) * invDet;
        const bZ = (du1 * e2[2] - du2 * e1[2]) * invDet;

        for (const vid of [i0, i1, i2]) {
            const idx = vid * 3;
            tanA[idx] += tX;
            tanA[idx + 1] += tY;
            tanA[idx + 2] += tZ;
            tanB[idx] += bX;
            tanB[idx + 1] += bY;
            tanB[idx + 2] += bZ;
        }
    }

    for (let v = 0; v < vertexCount; v++) {
        // ✔修复：正确读取三个分量
        const tX = tanA[v * 3 + 0];
        const tY = tanA[v * 3 + 1];
        const tZ = tanA[v * 3 + 2];

        const bX = tanB[v * 3 + 0];
        const bY = tanB[v * 3 + 1];
        const bZ = tanB[v * 3 + 2];

        // 归一切线
        let len = Math.hypot(tX, tY, tZ);
        let ntX = 0, ntY = 0, ntZ = 0;
        if(len > EPSILON){
            ntX = tX / len;
            ntY = tY / len;
            ntZ = tZ / len;
        }

        // =========标准w(sign)计算=========
        // 注意：这里需要传入顶点法线！！
        // ⚠️当前函数缺少normals入参！！！！！
        // 没有normal，无法做Gram‑Schmidt正交，sign计算不准。
        // 临时先跑通，后续传入normals数组。
        const lenB = Math.hypot(bX,bY,bZ);
        let sign = 1;
        if(lenB>EPSILON){
            // cross(T,B)
            const crX = ntY * bZ - ntZ * bY;
            const crY = ntZ * bX - ntX * bZ;
            const crZ = ntX * bY - ntY * bX;
            const dotVal = crX*bX + crY*bY + crZ*bZ;
            sign = dotVal > 0 ? 1 : -1;
        }

        out[v * 4 + 0] = ntX;
        out[v * 4 + 1] = ntY;
        out[v * 4 + 2] = ntZ;
        out[v * 4 + 3] = sign;
    }
}