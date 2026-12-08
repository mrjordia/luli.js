import type { AssetScheduler } from '../asset-loader';
import { createAbortError } from './abort';

/** 加载调度器配置（并发上限 / 重试等）。 */
export interface AssetSchedulerConfig {
    /** 最大并发数，默认 6 */
    maxConcurrent?: number;
}

interface ScheduledTask {
    readonly run: () => Promise<unknown>;
    readonly resolve: (value: unknown) => void;
    readonly reject: (reason: unknown) => void;
    readonly signal?: AbortSignal;
    onAbort?: () => void;
}

/**
 * 并发调度器实现。
 *
 * 注意：调度的是“任务本身”，不负责取消正在运行的任务；
 * 运行中的任务需要通过传入的 signal 自行中断网络/解析。
 */
export class AssetSchedulerImpl implements AssetScheduler {
    private readonly _queue: ScheduledTask[] = [];
    private _running = 0;
    private _maxConcurrent: number;
    private _destroyed = false;
    private readonly _idleWaiters: Array<() => void> = [];

    constructor(config: AssetSchedulerConfig = {}) {
        this._maxConcurrent = this._normalizeMax(config.maxConcurrent ?? 6);
    }

    public get maxConcurrent(): number { return this._maxConcurrent; }
    public get running(): number { return this._running; }
    public get pending(): number { return this._queue.length; }

    public setMaxConcurrent(value: number): void {
        this._maxConcurrent = this._normalizeMax(value);
        this._pump();
    }

    public schedule<T>(task: () => Promise<T>, signal?: AbortSignal): Promise<T> {
        if (this._destroyed) {
            return Promise.reject(new Error('[AssetScheduler] 调度器已销毁'));
        }
        if (signal?.aborted) {
            return Promise.reject(createAbortError());
        }

        return new Promise<T>((resolve, reject) => {
            const item: ScheduledTask = {
                run: () => task(),
                resolve: value => resolve(value as T),
                reject,
                signal,
            };

            if (signal) {
                item.onAbort = () => {
                    const index = this._queue.indexOf(item);
                    if (index >= 0) {
                        this._queue.splice(index, 1);
                        this._detachAbort(item);
                        reject(createAbortError());
                    }
                };
                signal.addEventListener('abort', item.onAbort, { once: true });
            }

            this._queue.push(item);
            this._pump();
        });
    }

    /** 等待当前队列与运行中的任务全部结束。 */
    public onIdle(): Promise<void> {
        if (this._running === 0 && this._queue.length === 0) {
            return Promise.resolve();
        }
        return new Promise<void>(resolve => this._idleWaiters.push(resolve));
    }

    public destroy(): void {
        if (this._destroyed) return;
        this._destroyed = true;
        const pending = this._queue.splice(0, this._queue.length);
        for (const item of pending) {
            this._detachAbort(item);
            item.reject(new Error('[AssetScheduler] 调度器已销毁'));
        }
        this._flushIdle();
    }

    private _pump(): void {
        while (!this._destroyed
            && this._running < this._maxConcurrent
            && this._queue.length > 0) {
            const item = this._queue.shift()!;
            this._run(item);
        }
        if (this._running === 0 && this._queue.length === 0) {
            this._flushIdle();
        }
    }

    private _run(item: ScheduledTask): void {
        this._running++;
        this._detachAbort(item);
        void Promise.resolve()
            .then(item.run)
            .then(item.resolve, item.reject)
            .finally(() => {
                this._running--;
                this._pump();
            });
    }

    private _detachAbort(item: ScheduledTask): void {
        if (!item.signal || !item.onAbort) return;
        item.signal.removeEventListener('abort', item.onAbort);
        item.onAbort = undefined;
    }

    private _flushIdle(): void {
        if (this._running !== 0 || this._queue.length !== 0) return;
        const waiters = this._idleWaiters.splice(0, this._idleWaiters.length);
        for (const resolve of waiters) resolve();
    }

    private _normalizeMax(value: number): number {
        if (!Number.isFinite(value) || value < 1) {
            throw new Error('[AssetScheduler] maxConcurrent 必须 >= 1');
        }
        return Math.floor(value);
    }
}

/** 双入口共享的全局调度器。 */
export const globalAssetScheduler = new AssetSchedulerImpl();
