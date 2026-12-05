/**
 * 动画子系统统计键。
 *
 * 字符串值保持稳定，便于已有日志/报表继续匹配；新增指标直接在此追加即可。
 */
export enum ANIMATION_STATS_TYPE {
    /**
     * 动画系统每帧总耗时（毫秒）。
     * 所有 Viewport 的 AnimationSystem.update 会累加到同一帧；
     * 多 Viewport 共享场景时可据此判断重复驱动成本。
     */
    ANIMATION_UPDATE_MS = 'animation_update_ms',
    /** 每帧参与动画更新的实体数（Skeleton + Animation 同时启用） */
    ANIMATION_ENTITIES = 'animation_entities',
    /** 每帧活跃播放状态总数（含跨 Viewport 重复计数） */
    ANIMATION_ACTIVE_STATES = 'animation_active_states',
    /** 每帧轨道查找次数；用于暴露 O(骨骼 × 状态 × 轨道) 的线性查找成本 */
    ANIMATION_TRACK_LOOKUPS = 'animation_track_lookups',
    /** 每帧真正执行的关键帧采样次数 */
    ANIMATION_TRACK_SAMPLES = 'animation_track_samples',
    /** 每帧骨骼混合次数（普通层写入 + 加法层叠加） */
    ANIMATION_LAYER_BLENDS = 'animation_layer_blends',
    /** 每帧蒙皮调色板上传次数；无活跃状态仍上传时会计入 */
    ANIMATION_PALETTE_UPLOADS = 'animation_palette_uploads',
    /** 每帧蒙皮调色板上传字节数 */
    ANIMATION_PALETTE_UPLOAD_BYTES = 'animation_palette_upload_bytes',
    /** 每帧“没有任何活跃播放状态却仍上传调色板”的次数 */
    ANIMATION_UPLOADS_WITHOUT_STATE = 'animation_uploads_without_state',
}
