/**
 * 统计键。
 *
 * `Stats` 是通用组件：只接收字符串键，不依赖渲染 / 动画 / 实例化等任何具体模块。
 * 内置键由各模块就近定义（`RENDER_STATS_TYPE` / `ANIMATION_STATS_TYPE` / `INSTANCING_STATS_TYPE`），
 * 自定义键可为任意字符串。
 *
 * 方法签名保留泛型参数 `K extends StatKey`：调用方传入枚举或字面量时保留其精确类型，
 * 后续若需要收紧键集合（例如引入 `StatKeyRegistry` 做声明合并），无需改动 Stats 本体。
 * @group 工具
 */
export type StatKey = string;

/**
 * 通用统计容器：按字符串键累计「帧值 / 总值 / 均值」。
 *
 * @remarks
 * 键的语义由使用方模块负责，本文件不感知任何业务指标。
 * 所有写入方法在统计关闭（{@link Stats.active}）时会直接跳过，生产环境可零成本关闭。
 * @group 工具
 */
export class Stats {

    private constructor() { }
    private static _enabled: boolean = false;
    private static _records: Record<string, number | string> = {};
    private static _frameRecords: Record< string, number> = {};
    private static _totalRecords: Record< string, number> = {};
    private static _averageRecords: Record< string, number> = {};
    private static _frameCount: number = 0;

    /** 开启/关闭统计；关闭后所有 `record` / `accumulate` 调用直接返回，便于生产环境零成本关闭。 */
    public static active(bool: boolean): void {
        this._enabled = bool;
    }

    /** 当前是否启用统计；调用方可据此跳过昂贵的统计计算 */
    public static get enabled(): boolean {
        return this._enabled;
    }

    /**
     * 读取最近一次 {@link Stats.record} 写入的值。
     * @param type 统计键
     * @returns 记录值；从未记录时返回 0
     */
    public static get<K extends StatKey = StatKey>(type: K): number | string {
        return this._records[type] || 0;
    }

    /**
     * 读取「当前帧」累加值（{@link Stats.flushFrame} 后清零）。
     * @param type 统计键
     * @returns 本帧累加值；未累加时返回 0
     */
    public static getFrame<K extends StatKey = StatKey>(type: K): number {
        return this._frameRecords[type] || 0;
    }

    /**
     * 读取「累计」总值（{@link Stats.flushTotal} 后清零）。
     * @param type 统计键
     * @returns 累计值；未累加时返回 0
     */
    public static getTotal<K extends StatKey = StatKey>(type: K): number {
        return this._totalRecords[type] || 0;
    }

    /**
     * 读取「平均每帧」值（总值 / 累计帧数）。
     * @param type 统计键
     * @returns 平均值；无数据时返回 0
     */
    public static getAverage<K extends StatKey = StatKey>(type: K): number {
        return this._averageRecords[type] || 0;
    }

    /**
     * 直接记录一个「快照」值（覆盖式），用于记录瞬时量（如当前 FPS、当前对象数）。
     * @param type 统计键
     * @param info 记录值
     */
    public static record<K extends StatKey = StatKey>(type: K, info: number | string): void {
        if (!this._enabled) return;
        this._records[type] = info;
    }

    /**
     * 累加「当前帧」计数，用于统计每帧事件量（如每帧 draw call 数）。
     * @param type 统计键
     * @param value 增量，默认 1
     */
    public static frameAccumulate<K extends StatKey = StatKey>(type: K, value: number = 1): void {
        if (!this._enabled) return;
        this._frameRecords[type] = (this._frameRecords[type] || 0) + value;
    }

    /**
     * 累加「累计」总量，并更新平均值与帧计数。
     * @param type 统计键
     * @param value 增量，默认 1
     */
    public static totalAccumulate<K extends StatKey = StatKey>(type: K, value: number = 1): void {
        if (!this._enabled) return;
        this._frameCount++;
        this._totalRecords[type] = (this._totalRecords[type] || 0) + value;
        this._computeAverage(type);
    }

    /** 清零所有「当前帧」计数；通常在每帧开始时调用。 */
    public static flushFrame(): void {
        if (!this._enabled) return;
        for (const type in this._frameRecords) {
            this._frameRecords[type] = 0;
        }
    }

    /** 清零所有「累计」计数与帧计数；通常在停止统计或重置基线时调用。 */
    public static flushTotal(): void {
        if (!this._enabled) return;
        for (const type in this._totalRecords) {
            this._totalRecords[type] = 0;
        }
        this._frameCount = 0;
    }

    private static _computeAverage<K extends StatKey>(type: K): void {
        const total = this._totalRecords[type] || 0;
        const frames = this._frameCount || 1;
        this._averageRecords[type] = frames > 0 ? total / frames : 0;
    }

}