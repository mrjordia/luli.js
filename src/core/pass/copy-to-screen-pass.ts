import { PASS_NAME, PASS_PRIORITY } from "../../constant";
import { OutputPass } from "./output-pass";

/**
 * @deprecated 使用 `OutputPass`。保留 CopyToScreenPass 作为兼容名称。
 */
export class CopyToScreenPass extends OutputPass {
    public readonly name = PASS_NAME.COPY_TO_SCREEN;
    public readonly priority = PASS_PRIORITY.COPY_SCREEN;
}
