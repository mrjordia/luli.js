/**
 * 粒子系统统计键。
 *
 * 与 `Stats` 解耦：Stats 只接收字符串键，键的定义属于使用方模块。
 */
export enum PARTICLE_STATS_TYPE {
    /** 每帧参与更新的发射器数量 */
    PARTICLE_EMITTERS = 'particle_emitters',
    /** 每帧存活粒子总数 */
    PARTICLE_ALIVE = 'particle_alive',
    /** 每帧新生成粒子数 */
    PARTICLE_SPAWNED = 'particle_spawned',
    /** 每帧因容量/上限被拒绝的粒子数 */
    PARTICLE_OVERFLOW = 'particle_overflow',
    /** 每帧实例缓冲上传字节数 */
    PARTICLE_UPLOAD_BYTES = 'particle_upload_bytes',
    /** 每帧模拟耗时（毫秒） */
    PARTICLE_UPDATE_MS = 'particle_update_ms',
    /** 每帧 GPU 粒子发射器数量 */
    PARTICLE_GPU_EMITTERS = 'particle_gpu_emitters',
    /** 每帧 GPU 粒子活跃实例数（固定池） */
    PARTICLE_GPU_ACTIVE = 'particle_gpu_active',
    /** 每帧 CPU 网格粒子发射器数量 */
    PARTICLE_MESH_EMITTERS = 'particle_mesh_emitters',
    /** 每帧 CPU 网格粒子活跃实例数 */
    PARTICLE_MESH_ACTIVE = 'particle_mesh_active',
}
