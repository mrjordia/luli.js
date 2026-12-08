/** ImageTexture 可用于设备丢失重建的来源。 */
export type ImageTextureSource =
    | { kind: 'url'; url: string }
    | { kind: 'data'; data: Uint8Array; mimeType: string | null };

const IMAGE_MIME_BY_EXTENSION: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.bmp': 'image/bmp',
    '.avif': 'image/avif',
};

/**
 * 根据 URL 扩展名推断图片 MIME 类型。
 * @param url 图片地址
 * @returns 推断出的 MIME 类型；无法识别时返回 null
 * @group 纹理
 */
export function inferImageMimeType(url: string): string | null {
    const path = url.split('?')[0].split('#')[0].toLowerCase();
    const dot = path.lastIndexOf('.');
    if (dot < 0) return null;
    return IMAGE_MIME_BY_EXTENSION[path.slice(dot)] ?? null;
}

function ensureBitmapSupport(): void {
    if (typeof createImageBitmap !== 'function') {
        throw new Error('[ImageSource] 当前环境不支持 createImageBitmap');
    }
}

/** 从字节创建 ImageBitmap；字节会被复制，避免引用调用方缓冲区。 */
export async function decodeImageBitmapFromBytes(
    data: Uint8Array,
    mimeType: string | null
): Promise<ImageBitmap> {
    ensureBitmapSupport();
    const copy = new Uint8Array(data.byteLength);
    copy.set(data);
    const blob = new Blob(
        [copy.buffer],
        { type: mimeType ?? 'application/octet-stream' }
    );
    return createImageBitmap(blob);
}

/** 按来源创建 ImageBitmap。 */
export async function decodeImageBitmapFromSource(
    source: ImageTextureSource
): Promise<ImageBitmap> {
    if (source.kind === 'data') {
        return decodeImageBitmapFromBytes(source.data, source.mimeType);
    }

    if (typeof fetch !== 'function') {
        throw new Error('[ImageSource] 当前环境不支持 fetch');
    }
    const response = await fetch(source.url);
    if (!response.ok) {
        throw new Error(`[ImageSource] 加载 ${source.url} 失败: ${response.status}`);
    }
    const blob = await response.blob();
    ensureBitmapSupport();
    return createImageBitmap(blob);
}

/** 创建 1x1 纯色 ImageBitmap，供品红兜底使用。 */
export async function createSolidImageBitmap(
    rgba: readonly [number, number, number, number]
): Promise<ImageBitmap> {
    ensureBitmapSupport();
    if (typeof ImageData === 'undefined') {
        throw new Error('[ImageSource] 当前环境不支持 ImageData');
    }
    const data = new ImageData(new Uint8ClampedArray(rgba), 1, 1);
    return createImageBitmap(data);
}
