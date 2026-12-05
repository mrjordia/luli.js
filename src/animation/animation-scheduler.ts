/**
 * 动画全局调度器。
 *
 * 职责：
 * - 全局时间缩放与暂停；
 * - 帧间隔上限，避免切后台回来一帧推进数秒；
 * - 按 Scene（scene.rootEntities 数组身份）去重，保证同一场景被多个 Viewport
 *   渲染时，动画每帧只推进一次。
 *
 * 注意：调度器只管理“时间与去重”，具体的状态推进、姿态求解仍由
 * AnimationSystem / AnimationComponent 完成。
 */
export class AnimationScheduler {
    private static _instance: AnimationScheduler | null = null;

    public static get instance(): AnimationScheduler {
        if (!AnimationScheduler._instance) {
            AnimationScheduler._instance = new AnimationScheduler();
        }
        return AnimationScheduler._instance;
    }

    /** 单帧最大推进时间（秒）；<=0 表示不限制 */
    public maxDelta = 0.1;
    /** 全局时间缩放，>=0 */
    public timeScale = 1;
    /** 是否暂停所有动画推进 */
    public paused = false;

    /** Scene 根实体数组 -> 最近一次更新的帧号 */
    private _sceneFrame = new WeakMap<object, number>();

    private constructor() { }

    /** 暂停所有动画；已计算的姿态与调色板保留 */
    public pause(): void {
        this.paused = true;
    }

    /** 恢复动画推进 */
    public resume(): void {
        this.paused = false;
    }

    /** 设置全局时间缩放 */
    public setTimeScale(value: number): void {
        if (!Number.isFinite(value) || value < 0) {
            console.warn(`[AnimationScheduler] 非法 timeScale: ${value}，已忽略`);
            return;
        }
        this.timeScale = value;
    }

    /** 设置单帧最大推进时间；<=0 表示不限制 */
    public setMaxDelta(value: number): void {
        if (!Number.isFinite(value)) {
            console.warn(`[AnimationScheduler] 非法 maxDelta: ${value}，已忽略`);
            return;
        }
        this.maxDelta = value;
    }

    /**
     * 计算本帧实际使用的 delta。
     * 非法值、负数返回 0；超过 maxDelta 时截断；最后乘以全局 timeScale。
     */
    public getEffectiveDelta(delta: number): number {
        if (!Number.isFinite(delta) || delta <= 0) return 0;

        let effective = delta;
        if (this.maxDelta > 0 && effective > this.maxDelta) {
            effective = this.maxDelta;
        }
        return effective * this.timeScale;
    }

    /**
     * 判断指定 Scene 本帧是否应更新动画。
     * frameId 省略时始终返回 true（兼容外部直接调用 system.update 的场景）。
     */
    public shouldUpdateScene(sceneRoots: object, frameId?: number): boolean {
        if (frameId === undefined) return true;

        const lastFrame = this._sceneFrame.get(sceneRoots);
        if (lastFrame === frameId) return false;

        this._sceneFrame.set(sceneRoots, frameId);
        return true;
    }

    /** 清除所有调度状态（恢复默认时间参数） */
    public reset(): void {
        this.paused = false;
        this.timeScale = 1;
        this.maxDelta = 0.1;
        this._sceneFrame = new WeakMap<object, number>();
    }
}
