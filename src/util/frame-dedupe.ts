/**
 * 按对象身份 + 帧号去重的通用工具。
 *
 * @remarks
 * 用于"同一对象每帧最多执行一次"的场景（如共享 `Scene` 的模拟、重资源同步等）。
 * 键使用 `WeakMap` 保存，对象回收后状态自动释放。
 *
 * 判定语义与引擎内系统使用的帧号去重一致：帧号相等即视为本帧已执行。
 * @group 工具
 */
export class FrameDedupe {
    private _frames = new WeakMap<object, number>();

    /**
     * 判断并登记：同一 `key` 在 `frameId` 内首次调用返回 `true`。
     * @param key 去重键（对象身份）
     * @param frameId 引擎帧号
     * @returns 本帧首次调用返回 `true`，否则返回 `false`
     */
    public shouldRun(key: object, frameId: number): boolean {
        if (this._frames.get(key) === frameId) return false;
        this._frames.set(key, frameId);
        return true;
    }

    /**
     * 清除单个键的去重状态。
     * @param key 去重键
     */
    public forget(key: object): void {
        this._frames.delete(key);
    }

    /** 清除全部去重状态。 */
    public clear(): void {
        this._frames = new WeakMap<object, number>();
    }
}
