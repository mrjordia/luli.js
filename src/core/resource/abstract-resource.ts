import { UUIDGenerator } from "../../util/uuid";
import { RESOURCE_TYPE } from "../../constant";
import { DestroyableResource } from "../../util/destroyable";

export abstract class AbstractResource implements DestroyableResource {
    public abstract readonly type: RESOURCE_TYPE;
    public readonly id: string = UUIDGenerator.generate();
    public destroyed: boolean = false;
    /**
     * 资源重建版本号。
     * 设备丢失恢复等场景调用 recreate() 后自增，依赖该资源的组件可据此重新上传 CPU 侧数据。
     */
    public revision: number = 0;

    public abstract destroy(): void;

    /**
     * 重建底层 GPU 资源。
     * CPU 资源（骨架、动画剪辑等）可实现为空操作；
     * 需要异步恢复的资源（纹理重新下载等）可返回 Promise。
     */
    public abstract recreate(): void | Promise<void>;

    /** 由子类在重建完成后调用，通知依赖方资源已更新 */
    protected markRecreated(): void {
        this.revision++;
    }

}