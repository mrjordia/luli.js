/**
 * 渲染核心统计键。
 *
 * 统计键按模块就近定义：`Stats`（`util/stats.ts`）只接收字符串键，
 * 不依赖任何具体模块，因此新增指标无需修改 Stats 本体。
 */
export enum RENDER_STATS_TYPE {
    /** 被视锥剔除的渲染项数量（每帧累加） */
    CULLED_BY_FRUSTUM = 'culled_by_frustum',
    /** LOD 级别切换次数（每物体每次切换计 1） */
    LOD_LEVEL_SWITCHES = 'lod_level_switches',
    /** LOD 级别选择次数（每帧每物体 1 次，用于确认 LOD 确实在跑） */
    LOD_LEVEL_SAMPLES = 'lod_level_samples',
    /** 本帧写入 UBO 的灯数（多视口按视口累加，ADR-0004 §5.2） */
    LIGHT_SELECTED_COUNT = 'light_selected_count',
    /** 因预算被丢弃的灯数（含视锥 / range 粗筛淘汰与预算溢出） */
    LIGHT_DROPPED_COUNT = 'light_dropped_count',
    /** 因 `MAX_SHADOW_CAST_LIGHTS` 被丢弃的投影灯 */
    SHADOW_LIGHT_DROPPED = 'shadow_light_dropped',
    /** 空间索引全量重建次数（每帧累加；用于确认没在每帧重建） */
    SPATIAL_REBUILD_COUNT = 'spatial_rebuild_count',
    /** 空间索引查询返回的候选条目数 */
    SPATIAL_QUERY_CANDIDATES = 'spatial_query_candidates',
    /** 拾取调用次数 */
    PICK_RAYS = 'pick_rays',
    /** 精确拾取的三角形测试次数 */
    PICK_TRIANGLE_TESTS = 'pick_triangle_tests',
}
