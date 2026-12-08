/**
 * 统一的中止错误工具。
 * 浏览器与 Node 均可能提供 DOMException；没有时退回普通 Error。
 */
export function createAbortError(message = 'Aborted'): Error {
    if (typeof DOMException !== 'undefined') {
        return new DOMException(message, 'AbortError') as unknown as Error;
    }
    const error = new Error(message);
    error.name = 'AbortError';
    return error;
}

/**
 * 判断错误是否为中止（Abort）导致的错误。
 * @param error 待判定错误
 * @returns 若是 AbortError 返回 `true`
 * @group 资产
 */
export function isAbortError(error: unknown): boolean {
    return !!error
        && typeof error === 'object'
        && (error as { name?: unknown }).name === 'AbortError';
}

/** 可被 AbortSignal 中断的 sleep。 */
export function abortableSleep(ms: number, signal?: AbortSignal | null): Promise<void> {
    if (signal?.aborted) return Promise.reject(createAbortError());
    if (!(ms > 0)) return Promise.resolve();

    return new Promise<void>((resolve, reject) => {
        let timer: ReturnType<typeof setTimeout>;
        const onAbort = () => {
            clearTimeout(timer);
            signal?.removeEventListener('abort', onAbort);
            reject(createAbortError());
        };
        timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);
        signal?.addEventListener('abort', onAbort, { once: true });
    });
}
