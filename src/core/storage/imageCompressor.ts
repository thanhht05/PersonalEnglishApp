export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
}

/**
 * Compresses an image File/Blob on the client using an HTML Canvas
 * (max 800px on the longest edge, WebP with JPEG fallback) to keep
 * storage usage low (~40-100KB per word image).
 */
export async function compressImage(
  file: File | Blob,
  options: CompressImageOptions = {}
): Promise<{ blob: Blob; extension: string; mimeType: string }> {
  const maxDimension = options.maxDimension ?? 800;
  const quality = options.quality ?? 0.78;

  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') {
    const mimeType = file.type || 'image/webp';
    const extension = mimeType.includes('png') ? 'png' : mimeType.includes('jpeg') ? 'jpg' : 'webp';
    return { blob: file, extension, mimeType };
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Không thể khởi tạo canvas để nén ảnh.');
    }
    ctx.drawImage(bitmap, 0, 0, width, height);

    const webpBlob = await canvasToBlob(canvas, 'image/webp', quality);
    if (webpBlob && webpBlob.type === 'image/webp') {
      return { blob: webpBlob, extension: 'webp', mimeType: 'image/webp' };
    }

    const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', quality);
    if (jpegBlob) {
      return { blob: jpegBlob, extension: 'jpg', mimeType: 'image/jpeg' };
    }

    return { blob: file, extension: 'jpg', mimeType: file.type || 'image/jpeg' };
  } finally {
    bitmap.close();
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu ảnh.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Lỗi đọc dữ liệu ảnh.'));
    reader.readAsDataURL(blob);
  });
}
