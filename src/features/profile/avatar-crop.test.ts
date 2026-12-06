import { describe, expect, it } from 'vitest';

import {
  avatarCropBounds,
  avatarImageType,
  centeredCrop,
  decodeAvatar,
} from './avatar-crop';

describe('avatar crop', () => {
  it('recognizes the WebP signature even when the RIFF length contains non-ASCII bytes', () => {
    const signature = Uint8Array.of(
      82,
      73,
      70,
      70,
      0xc3,
      0xa9,
      0,
      0,
      87,
      69,
      66,
      80,
    );
    expect(avatarImageType(signature)).toBe('image/webp');
  });

  it('centers a square on either a landscape or portrait image', () => {
    expect(avatarCropBounds(1200, 800, centeredCrop)).toEqual({
      side: 800,
      x: 200,
      y: 0,
    });
    expect(avatarCropBounds(800, 1200, centeredCrop)).toEqual({
      side: 800,
      x: 0,
      y: 200,
    });
  });

  it('keeps a zoomed crop inside the image when sliders reach either edge', () => {
    expect(avatarCropBounds(1200, 800, { zoom: 2, x: 0, y: 100 })).toEqual({
      side: 400,
      x: 0,
      y: 400,
    });
    expect(avatarCropBounds(1200, 800, { zoom: 2, x: 100, y: 0 })).toEqual({
      side: 400,
      x: 800,
      y: 0,
    });
  });

  it('rejects empty and oversize files before decoding', async () => {
    await expect(
      decodeAvatar(new File([], 'empty.jpg', { type: 'image/jpeg' })),
    ).rejects.toThrow('5 MB');
    const large = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'large.png', {
      type: 'image/png',
    });
    await expect(decodeAvatar(large)).rejects.toThrow('5 MB');
  });
});
