/**
 * GPU 设备访问边界。
 *
 * 资源 / 材质 / Pass / 系统等下层模块统一通过这里取 device，
 * 不再 import `Engine`，从而打断循环依赖：
 *
 *   Engine → Pass(ShadowPass) → Geometry → VertexInputBundle
 *          → GPUBufferResource → Engine   ← 原有环
 *
 * 只有 `Engine` 自己持有并注册 provider（在设备创建后 / 释放前），
 * 下层模块对设备的依赖变成"运行时注入"，模块图保持无环。
 */
export type GPUDeviceProvider = () => GPUDevice;

let provider: GPUDeviceProvider | null = null;

/** 由 Engine 在设备创建后调用；传入 null 表示设备已释放。 */
export function setGPUDeviceProvider(next: GPUDeviceProvider | null): void {
    provider = next;
}

/** 是否已注入设备（用于显式判断，避免把"未初始化"当成"设备丢失"） */
export function hasGPUDeviceProvider(): boolean {
    return provider !== null;
}

/** 获取当前 GPU 设备；未创建时抛错，语义与 Engine.device 保持一致。 */
export function getGPUDevice(): GPUDevice {
    if (!provider) {
        throw new Error("GPU设备未初始化");
    }
    return provider();
}
