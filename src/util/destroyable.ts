/**
 * 可销毁资源的最小契约：具备无参 `destroy()` 方法。
 *
 * @remarks
 * 引擎内的 GPU 资源（纹理、缓冲、管线等）与组件均实现该接口，
 * 由所属容器（如 `ResourceManager`、`Entity`）在生命周期结束时统一调用并释放底层资源。
 * @group 工具
 */
export interface DestroyableResource { destroy(): void; }

/**
 * 判断对象是否实现 {@link DestroyableResource}（即拥有可调用的 `destroy()` 方法）。
 *
 * @param resource 待判定的任意值
 * @returns 若为可销毁资源则返回 `true`
 * @group 工具
 */
export const isDestroyable = (resource: unknown): resource is DestroyableResource => {
    return resource !== null && typeof resource === 'object' && 'destroy' in resource && typeof (resource as any).destroy === 'function';
};