/**
 * Radiance `.hdr`（RGBE）解码器。
 *
 * 纯 CPU、零 GPU 依赖，便于在无设备环境做单测。
 *
 * 支持：
 * - 头部 `#?RADIANCE` / `#?RGBE`；
 * - `FORMAT=32-bit_rle_rgbe`（及 `_xyze`，按 RGB 处理）；
 * - 分辨率行 `-Y h +X w`（`-Y` 顶行在前；`+Y` 需翻转；`-X` 镜像列）；
 * - **new-style RLE**（每通道 run/literal）与 **flat / old-style RLE**（`1,1,1,count` 重复）。
 *
 * 输出为 **线性** RGBA float32（`.hdr` 本身就是线性数据，不做 tonemap、不做 sRGB 解码）。
 */

export interface HdrImageData {
    width: number;
    height: number;
    /**
     * RGBA，线性浮点，行主序。
     *
     * 默认「文件的第一行写到 data 的第 0 行」（与 `ImageTexture` 的
     * `copyExternalImageToTexture` 约定一致）；`flipY: true` 或头部为 `+Y` 时上下翻转。
     */
    data: Float32Array;
}

/** RGBE（`.hdr`）解码选项。 */
export interface RgbeDecodeOptions {
    /** 额外上下翻转（`+Y` 头部已自动翻转，这里再翻一次可回到文件顺序） */
    flipY?: boolean;
}

const NEW_RLE_MAGIC = 2;
const MIN_RLE_WIDTH = 8;
const MAX_RLE_WIDTH = 32767;

/** 读一行（以 `\n` 结尾），返回去掉 `\r` 的文本与下一行偏移 */
function readLine(bytes: Uint8Array, start: number): { line: string; next: number } {
    let end = start;
    while (end < bytes.length && bytes[end] !== 0x0a) end++;
    let line = '';
    for (let i = start; i < end; i++) {
        line += String.fromCharCode(bytes[i]);
    }
    return { line: line.replace(/\r$/, ''), next: Math.min(end + 1, bytes.length) };
}

/** 读一个字节；越界即报错（避免半截文件静默产出黑图） */
function u8(bytes: Uint8Array, offset: number): number {
    if (offset >= bytes.length) {
        throw new Error('[RGBE] 数据在解析过程中提前结束（文件可能被截断）');
    }
    return bytes[offset];
}

/**
 * 解码 `.hdr` 字节流。
 *
 * @throws Error 头部非法 / 尺寸非法 / RLE 尺寸不匹配 / 数据截断
 */
export function decodeRgbe(bytes: Uint8Array, options: RgbeDecodeOptions = {}): HdrImageData {
    if (bytes.length < 16) {
        throw new Error('[RGBE] 数据过短，不是有效的 .hdr 文件');
    }

    // ---------- 1. 头部 ----------
    const first = readLine(bytes, 0);
    if (!first.line.startsWith('#?')) {
        throw new Error(`[RGBE] 缺少 Radiance 魔数（首行应为 "#?RADIANCE"），实际 "${first.line}"`);
    }

    let offset = first.next;
    let format = '';
    let sawBlank = false;
    while (offset < bytes.length) {
        const { line, next } = readLine(bytes, offset);
        offset = next;
        if (line.trim() === '') {
            sawBlank = true;
            break;
        }
        const match = /^FORMAT=(.+)$/.exec(line.trim());
        if (match) format = match[1].trim();
    }
    if (!sawBlank) {
        throw new Error('[RGBE] 头部没有以空行结束，文件格式不完整');
    }
    if (format && format !== '32-bit_rle_rgbe' && format !== '32-bit_rle_xyze') {
        throw new Error(`[RGBE] 不支持的 FORMAT：${format}（仅支持 32-bit_rle_rgbe）`);
    }

    // ---------- 2. 分辨率行 ----------
    const resLine = readLine(bytes, offset);
    offset = resLine.next;
    const tokens = resLine.line.trim().split(/\s+/);
    if (tokens.length !== 4) {
        throw new Error(`[RGBE] 分辨率行非法："${resLine.line}"`);
    }
    const [yToken, hToken, xToken, wToken] = tokens;
    if (!/^[+-][XY]$/.test(yToken) || !/^[+-][XY]$/.test(xToken)) {
        throw new Error(`[RGBE] 分辨率行缺少方向标记："${resLine.line}"`);
    }
    const height = Number(hToken);
    const width = Number(wToken);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
        throw new Error(`[RGBE] 分辨率数值非法：${resLine.line}`);
    }

    // `-Y` = 文件顶行即数据首行；`+Y` 需要翻转；`-X` 需要镜像列
    let flipVertical = yToken === '+Y';
    if (options.flipY) flipVertical = !flipVertical;
    const mirrorX = xToken === '-X';

    // ---------- 3. 逐扫描线解码 ----------
    const data = new Float32Array(width * height * 4);
    const scan = new Uint8Array(width * 4);
    const rgbe = new Uint8Array(4);

    for (let row = 0; row < height; row++) {
        offset = decodeScanline(bytes, offset, width, scan, rgbe);
        const dstRow = flipVertical ? height - 1 - row : row;
        writeRow(data, dstRow, width, scan, mirrorX);
    }

    return { width, height, data };
}

/**
 * 解码一条扫描线到 `scan`（长度 `width * 4`，布局为 4 个通道平面）。
 * @returns 新的字节偏移
 */
function decodeScanline(
    bytes: Uint8Array,
    offset: number,
    width: number,
    scan: Uint8Array,
    rgbe: Uint8Array
): number {
    const canRle = width >= MIN_RLE_WIDTH && width <= MAX_RLE_WIDTH;
    if (canRle) {
        rgbe[0] = u8(bytes, offset);
        rgbe[1] = u8(bytes, offset + 1);
        rgbe[2] = u8(bytes, offset + 2);
        rgbe[3] = u8(bytes, offset + 3);

        // new-style RLE 标记：`2 2 <hi(bit7=0)> <lo>` 且宽度与头部一致
        if (rgbe[0] === NEW_RLE_MAGIC && rgbe[1] === NEW_RLE_MAGIC && (rgbe[2] & 0x80) === 0) {
            const scanWidth = (rgbe[2] << 8) | rgbe[3];
            if (scanWidth !== width) {
                throw new Error(`[RGBE] RLE 扫描线宽度不匹配：期望 ${width}，实际 ${scanWidth}`);
            }
            offset += 4;
            for (let channel = 0; channel < 4; channel++) {
                offset = decodeChannel(bytes, offset, width, scan, channel);
            }
            return offset;
        }
    }

    // flat / old-style RLE：逐像素读，遇 `1,1,1,count` 重复上一像素
    return decodeFlatScanline(bytes, offset, width, scan, rgbe);
}

/** new-style RLE：单通道的 run / literal 解码 */
function decodeChannel(
    bytes: Uint8Array,
    offset: number,
    width: number,
    scan: Uint8Array,
    channel: number
): number {
    let x = 0;
    while (x < width) {
        let count = u8(bytes, offset++);
        if (count > 128) {
            // repeat：`count - 128` 个相同的值
            count -= 128;
            if (x + count > width) {
                throw new Error('[RGBE] RLE repeat 越过扫描线末尾');
            }
            const value = u8(bytes, offset++);
            for (let i = 0; i < count; i++) {
                scan[(x + i) * 4 + channel] = value;
            }
        } else {
            if (count === 0) {
                throw new Error('[RGBE] RLE literal 长度为 0');
            }
            if (x + count > width) {
                throw new Error('[RGBE] RLE literal 越过扫描线末尾');
            }
            for (let i = 0; i < count; i++) {
                scan[(x + i) * 4 + channel] = u8(bytes, offset++);
            }
        }
        x += count;
    }
    return offset;
}

/** flat / old-style RLE 扫描线 */
function decodeFlatScanline(
    bytes: Uint8Array,
    offset: number,
    width: number,
    scan: Uint8Array,
    rgbe: Uint8Array
): number {
    let x = 0;
    let prevR = 0;
    let prevG = 0;
    let prevB = 0;
    let prevE = 0;
    let hasPrev = false;

    while (x < width) {
        rgbe[0] = u8(bytes, offset++);
        rgbe[1] = u8(bytes, offset++);
        rgbe[2] = u8(bytes, offset++);
        rgbe[3] = u8(bytes, offset++);

        if (rgbe[0] === 1 && rgbe[1] === 1 && rgbe[2] === 1) {
            const count = rgbe[3];
            if (count === 0) {
                throw new Error('[RGBE] old-style RLE 的重复次数为 0');
            }
            if (!hasPrev) {
                throw new Error('[RGBE] old-style RLE 在首个像素前就要求重复');
            }
            if (x + count > width) {
                throw new Error('[RGBE] old-style RLE 越过扫描线末尾');
            }
            for (let i = 0; i < count; i++, x++) {
                writePixel(scan, x, prevR, prevG, prevB, prevE);
            }
            continue;
        }

        writePixel(scan, x, rgbe[0], rgbe[1], rgbe[2], rgbe[3]);
        prevR = rgbe[0];
        prevG = rgbe[1];
        prevB = rgbe[2];
        prevE = rgbe[3];
        hasPrev = true;
        x++;
    }

    return offset;
}

/** 写入通道平面缓冲 */
function writePixel(
    scan: Uint8Array,
    x: number,
    r: number,
    g: number,
    b: number,
    e: number
): void {
    const base = x * 4;
    scan[base] = r;
    scan[base + 1] = g;
    scan[base + 2] = b;
    scan[base + 3] = e;
}

/**
 * 通道平面 → 线性 RGBA float。
 *
 * Radiance 指数约定：`value = mantissa * 2^(e - 136)`（`128` 是 0.5 的偏移，`8` 是 mantissa 的位宽）。
 */
function writeRow(
    data: Float32Array,
    row: number,
    width: number,
    scan: Uint8Array,
    mirrorX: boolean
): void {
    for (let x = 0; x < width; x++) {
        const src = x * 4;
        const e = scan[src + 3];
        const dstX = mirrorX ? width - 1 - x : x;
        let dst = ((row * width) + dstX) * 4;

        if (e === 0) {
            data[dst++] = 0;
            data[dst++] = 0;
            data[dst++] = 0;
            data[dst] = 1;
            continue;
        }

        const scale = Math.pow(2, e - 136);
        data[dst++] = scan[src] * scale;
        data[dst++] = scan[src + 1] * scale;
        data[dst++] = scan[src + 2] * scale;
        data[dst] = 1;
    }
}

