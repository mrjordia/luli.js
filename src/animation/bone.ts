import { Matrix44 } from '../math/matrix44';
import { Vector3 } from '../math/vector3';
import { Quaternion } from '../math/quaternion';

/** 骨骼数据，纯CPU数据，对应glTF Bone */
export class Bone {
    public index: number;
    public name: string;
    public parentIndex: number; // -1代表无父骨骼(根骨骼)
    /** glTF 中对应的 node 索引，非 glTF 骨架为 -1 */
    public nodeIndex: number;

    // 绑定姿态本地变换
    public bindPosition: Vector3;
    public bindRotation: Quaternion;
    public bindScale: Vector3;

    /** 逆绑定矩阵 inverse bind matrix */
    public inverseBindMatrix: Matrix44;

    constructor(index: number, name: string, parentIndex: number = -1, nodeIndex: number = -1) {
        this.index = index;
        this.name = name;
        this.parentIndex = parentIndex;
        this.nodeIndex = nodeIndex;
        this.bindPosition = new Vector3();
        this.bindRotation = new Quaternion();
        this.bindScale = new Vector3(1, 1, 1);
        this.inverseBindMatrix = new Matrix44();
    }
}