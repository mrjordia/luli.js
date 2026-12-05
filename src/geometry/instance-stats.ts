/**
 * 实例化渲染统计键。
 *
 * 与 `Stats` 解耦：Stats 只接收字符串键，键的定义属于使用方模块。
 */
export enum INSTANCING_STATS_TYPE {
    /** 每帧实例化绘制的批次数（每个批只产生一次 draw） */
    INSTANCED_DRAW_CALLS = 'instanced_draw_calls',
    /** 每帧实例总数（各批实例数累加） */
    INSTANCE_COUNT = 'instance_count',
    /** 每帧实例缓冲上传字节数（用于定位逐帧全量上传的成本） */
    INSTANCE_UPLOAD_BYTES = 'instance_upload_bytes',
}
