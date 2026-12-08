import { RESOURCE_TYPE } from '../../constant';
import { AbstractResource } from './abstract-resource';

/**
 * 资源管理器（单例）：登记 / 释放 / 重建所有 GPU 资源，支撑设备丢失后的恢复。
 * @group 资源
 */
export class ResourceManager {
    private static _instance: ResourceManager;

    public static get instance(): ResourceManager {
        if (!this._instance) this._instance = new ResourceManager();
        return this._instance;
    }

    private _resourceMap = new Map<RESOURCE_TYPE, Set<AbstractResource>>();

    private _resourceIdMap = new Map<string, AbstractResource>();

    public register(res: AbstractResource): void {
        if (this._resourceIdMap.has(res.id)) {
            console.warn(`[ResourceManager] 资源重复注册: ${res.id}`);
            return;
        }
        if (!this._resourceMap.has(res.type)) {
            this._resourceMap.set(res.type, new Set());
        }
        this._resourceMap.get(res.type)!.add(res);
        this._resourceIdMap.set(res.id, res);
        // console.log(`[ResourceManager] 注册资源: ${res.id}`);
    }

    public unregister(res: AbstractResource): void {
        this._resourceMap.get(res.type)?.delete(res);
        this._resourceIdMap.delete(res.id);
    }

    public release(res: AbstractResource): void {
        if (res.destroyed) return;
        res.destroy();
        this.unregister(res);
    }

    public releaseByType(type: RESOURCE_TYPE): void {
        const set = this._resourceMap.get(type);
        if (!set) return;
        for (const res of set) {
            this.release(res);
        }
        set.clear();
    }

    public releaseAll(): void {
        for (const [_, set] of this._resourceMap) {
            for (const res of set) {
                this.release(res);
            }
            set.clear();
        }
        this._resourceIdMap.clear();
        console.log('[ResourceManager] 所有GPU资源已统一释放');
    }

    /**
     * 重建全部资源（设备丢失恢复时使用）。
     * 先对资源集合做快照，避免资源在 recreate() 内部释放/注册时修改 Set 导致迭代异常。
     * 支持异步重建（例如纹理重新下载）。
     */
    public async recreateAll(): Promise<void> {
        const resources: AbstractResource[] = [];
        for (const [_, set] of this._resourceMap) {
            for (const res of set) {
                resources.push(res);
            }
        }

        for (const res of resources) {
            if (res.destroyed) continue;
            try {
                await res.recreate();
            } catch (error) {
                console.error(`[ResourceManager] 资源重建失败: ${res.type} (${res.id})`, error);
            }
        }
        console.log('[ResourceManager] 所有GPU资源已重建');
    }

    public debugPrintStats(): void {
        console.log('===== GPU 资源统计 =====');
        for (const [type, set] of this._resourceMap) {
            console.log(`${type}: ${set.size} 个`);
        }
    }
}