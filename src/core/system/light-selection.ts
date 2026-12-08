import { LIGHT_TYPE } from '../../constant';
import { AbstractLightComponent } from '../../light/abstract-light-component';
import { Geometry } from '../../math/geometry';
import { Frustum } from '../../math/frustum';
import { Sphere } from '../../math/sphere';
import { Vector3 } from '../../math/vector3';
import * as Algebra from '../../math/algebra';

/**
 * 灯预算选择（ADR-0004 §5.2）。
 *
 * 纯函数 + 模块级 scratch：不接触 GPU、不依赖 `LightSystem` 实例，
 * 因此可以在无设备环境单测（见 `__tests__/light-selection.test.ts`）。
 *
 * 规则：
 *  1. `AMBIENT` / `DIRECTIONAL` **永远入选**（保持收集顺序），但同样占用 `budget` 槽位；
 *  2. `POINT` / `SPOT` 先做**影响力球 × 视锥**粗筛（球心 = 世界位置，半径 = range），
 *     再做距离打分：`score = 1 / max(distance - range, ε)`；
 *  3. **迟滞**：上一帧入选的灯分数乘以 `1 + hysteresis`，避免相机微动导致反复进出；
 *  4. 同分用灯组件 id 作**稳定次级键**，保证结果可复现；
 *  5. 超出预算的部分只计数（`dropped`），不再静默消失 —— 由调用方写入统计键。
 *
 * 为什么"影响力球 × 视锥"而不是"灯心 × 视锥"：灯心在视锥外时仍可能照亮视锥内物体，
 * 只有整个影响力球都在视锥外才能安全排除。
 */

/**
 * 灯预算选择的输入。
 * @group 系统
 */
export interface LightSelectionOptions {
    /** 本帧收集到的全部灯（`LightSystem.currentLights`） */
    lights: ReadonlyArray<AbstractLightComponent>;
    /** 相机世界位置；`null` 表示无相机上下文（退化为按收集顺序取前 N） */
    cameraPosition: Vector3 | null;
    /** 相机视锥；`null` 表示不做粗筛 */
    frustum: Frustum | null;
    /** 预算（槽位数，通常 `MAX_LIGHTS`） */
    budget: number;
    /** 上一帧入选的灯 id（迟滞用） */
    previous: ReadonlySet<string> | null;
    /** 迟滞系数（0 ~ 1）；0 表示无迟滞 */
    hysteresis: number;
}

/** 距离衰减下限（避免 `distance == range` 时除零） */
const MIN_FALLOFF = 1e-3;

const _always: AbstractLightComponent[] = [];
const _scored: AbstractLightComponent[] = [];
const _scores: number[] = [];
const _order: number[] = [];
const _worldPosition = new Vector3();
const _probeSphere = new Sphere(0, 0, 0, 1);

/**
 * 把选中的灯写入 `out`（复用数组，不返回新数组）。
 * @param options 选择输入（灯列表 / 相机 / 视锥 / 预算 / 迟滞）
 * @param out 输出数组（会被清空并填充选中的灯）
 * @returns 被丢弃的灯数量（包含视锥粗筛淘汰与预算溢出）
 * @group 系统
 */
export function selectLights(options: LightSelectionOptions, out: AbstractLightComponent[]): number {
    out.length = 0;
    _always.length = 0;
    _scored.length = 0;
    _scores.length = 0;
    _order.length = 0;

    const { lights, cameraPosition, frustum, previous, hysteresis } = options;
    const budget = Math.max(0, Math.floor(options.budget));
    let dropped = 0;

    // ---- 1) 环境光 / 平行光：永远入选（保持收集顺序） ----
    for (let i = 0; i < lights.length; i++) {
        const light = lights[i];
        if (!light.enabled) continue;
        if (light.lightType === LIGHT_TYPE.AMBIENT || light.lightType === LIGHT_TYPE.DIRECTIONAL) {
            _always.push(light);
        }
    }
    const alwaysTaken = Math.min(_always.length, budget);
    for (let i = 0; i < alwaysTaken; i++) out.push(_always[i]);
    dropped += _always.length - alwaysTaken;

    // ---- 2) 点光 / 聚光：粗筛 + 打分 ----
    for (let i = 0; i < lights.length; i++) {
        const light = lights[i];
        if (!light.enabled) continue;
        if (light.lightType !== LIGHT_TYPE.POINT && light.lightType !== LIGHT_TYPE.SPOT) continue;

        const entity = light.entity;
        if (!entity) {
            dropped++;
            continue;
        }

        const position = entity.transformComponent.getWorldPosition(_worldPosition);
        const range = resolveLightRange(light);

        if (frustum) {
            Algebra.Set4(_probeSphere, position.x, position.y, position.z, range);
            if (!Geometry.frustumContainsSphere(frustum, _probeSphere)) {
                dropped++;
                continue;
            }
        }

        let score: number;
        if (cameraPosition) {
            const dx = position.x - cameraPosition.x;
            const dy = position.y - cameraPosition.y;
            const dz = position.z - cameraPosition.z;
            const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
            score = 1 / Math.max(distance - range, MIN_FALLOFF);
        } else {
            // 无相机上下文：退化为"越靠前分越高"，等价于按收集顺序取前 N
            score = 1 / (1 + _scored.length);
        }

        if (previous && previous.has(light.id)) {
            score *= 1 + Math.max(0, hysteresis);
        }

        _scored.push(light);
        _scores.push(score);
        _order.push(_order.length);
    }

    // ---- 3) 排序：分数降序，同分用 id 作稳定次级键 ----
    _order.sort((a, b) => {
        const sa = _scores[a];
        const sb = _scores[b];
        if (sa !== sb) return sb - sa;
        const ia = _scored[a].id;
        const ib = _scored[b].id;
        return ia < ib ? -1 : ia > ib ? 1 : 0;
    });

    // ---- 4) 按预算填充并统计溢出 ----
    for (let i = 0; i < _order.length; i++) {
        const light = _scored[_order[i]];
        if (out.length < budget) out.push(light);
        else dropped++;
    }

    return dropped;
}

/** 读取灯的 range（`POINT` / `SPOT` 有；其它类型视为 0） */
function resolveLightRange(light: AbstractLightComponent): number {
    const range = (light as unknown as { range?: number }).range;
    return typeof range === 'number' && Number.isFinite(range) && range > 0 ? range : 0;
}
