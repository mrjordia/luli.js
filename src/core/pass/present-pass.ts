import { PASS_NAME, PASS_PRIORITY } from "../../constant";
import { OutputPass } from "./output-pass";

/**
 * @deprecated 使用 `OutputPass`。保留 PresentPass 作为兼容名称。
 */
export class PresentPass extends OutputPass {
    public readonly name = PASS_NAME.PRESENT;
    public readonly priority = PASS_PRIORITY.COPY_SCREEN;
}
