export const avatarSize = 320;
export const avatarAccept = 'image/jpeg,image/png,image/webp';

export interface AvatarCrop {
  zoom: number;
  x: number;
  y: number;
}

export const centeredCrop: AvatarCrop = { zoom: 1, x: 50, y: 50 };

export function avatarCropBounds(
  width: number,
  height: number,
  crop: AvatarCrop,
) {
  const side = Math.min(width, height) / crop.zoom;
  return {
    side,
    x: ((width - side) * crop.x) / 100,
    y: ((height - side) * crop.y) / 100,
  };
}

export function avatarImageType(bytes: Uint8Array) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return 'image/jpeg';
  if (
    [137, 80, 78, 71, 13, 10, 26, 10].every(
      (byte, index) => bytes[index] === byte,
    )
  )
    return 'image/png';
  const decoder = new TextDecoder();
  if (
    decoder.decode(bytes.subarray(0, 4)) === 'RIFF' &&
    decoder.decode(bytes.subarray(8, 12)) === 'WEBP'
  )
    return 'image/webp';
  return null;
}

export async function decodeAvatar(file: File) {
  if (!file.size || file.size > 5 * 1024 * 1024)
    throw new Error('Chọn ảnh có dung lượng tối đa 5 MB.');
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (avatarImageType(bytes) !== file.type)
    throw new Error('Chọn ảnh JPEG, PNG hoặc WebP hợp lệ.');
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  }).catch(() => {
    throw new Error('Ảnh bị hỏng hoặc trình duyệt không đọc được.');
  });
  if (
    bitmap.width * bitmap.height > 20_000_000 ||
    Math.max(bitmap.width, bitmap.height) > 8192
  ) {
    bitmap.close();
    throw new Error(
      'Ảnh tối đa 20 triệu pixel và mỗi cạnh không quá 8.192 pixel.',
    );
  }
  return bitmap;
}

export function drawAvatar(
  canvas: HTMLCanvasElement,
  bitmap: ImageBitmap,
  crop: AvatarCrop,
) {
  const context = canvas.getContext('2d');
  if (!context) return false;
  const { side, x, y } = avatarCropBounds(bitmap.width, bitmap.height, crop);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, avatarSize, avatarSize);
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, x, y, side, side, 0, 0, avatarSize, avatarSize);
  return true;
}

export function encodeAvatar(canvas: HTMLCanvasElement) {
  return new Promise<File>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== 'image/jpeg' || blob.size > 1024 * 1024) {
          reject(new Error('Chưa thể tạo ảnh JPEG. Hãy chọn ảnh khác.'));
          return;
        }
        resolve(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.9,
    );
  });
}
