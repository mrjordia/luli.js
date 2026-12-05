/**
 * GPGPU 统计键。
 *
 * 与 `Stats`（`util/stats.ts`）解耦：Stats 只接收字符串键，键的定义属于使用方模块。
 * 命名与既有模块保持一致（snake_case），便于在同一个面板里聚合展示。
 */
export enum GPGPU_STATS_TYPE {
    /** 每帧 dispatch 次数 */
    DISPATCH_COUNT = 'gpgpu_dispatch_count',
    /** 每帧 dispatch 的线程组总数（x * y * z 累加） */
    DISPATCH_GROUPS = 'gpgpu_dispatch_groups',
    /** 每帧 dispatch 的调用总数（线程组数 * workgroup 规模，估算值） */
    DISPATCH_INVOCATIONS = 'gpgpu_dispatch_invocations',
    /** 计算缓冲常驻字节数（当前已分配总量） */
    BUFFER_BYTES = 'gpgpu_buffer_bytes',
    /** 每帧由 CPU 上传到计算缓冲的字节数 */
    BUFFER_UPLOAD_BYTES = 'gpgpu_buffer_upload_bytes',
    /** 每帧发起的回读请求数 */
    READBACK_REQUESTS = 'gpgpu_readback_requests',
    /** 每帧回读的字节数 */
    READBACK_BYTES = 'gpgpu_readback_bytes',
    /** 当前在飞（已提交未 map 完成）的回读请求数 */
    READBACK_PENDING = 'gpgpu_readback_pending',
}
