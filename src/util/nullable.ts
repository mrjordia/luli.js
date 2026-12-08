/**
 * 通用可空类型别名：扩展基础类型，同时支持 `null` 与 `undefined` 两种空值状态。
 *
 * @remarks
 * 适用于引擎中允许"未定义/空值"的场景（如可选的碰撞回调参数、未初始化的几何数据等）。
 * @typeParam T 基础类型（任意原始类型、对象或类实例）
 * @group 工具
 */
export type Nullable<T> = T | null | undefined;

/**
 * 判断值是否为 `null` 或 `undefined`。
 * @param value 待判定的值
 * @returns 为 `null` 或 `undefined` 时返回 `true`
 * @group 工具
 */
export function isNull<T>(value: T): boolean { return value === null || value === undefined; }