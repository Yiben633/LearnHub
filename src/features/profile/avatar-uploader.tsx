import { useEffect, useId, useRef, useState } from 'react';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/features/auth/auth-context';
import { toAppError } from '@/services/app-error';

import {
  avatarAccept,
  avatarSize,
  centeredCrop,
  decodeAvatar,
  drawAvatar,
  encodeAvatar,
} from './avatar-crop';

export function AvatarUploader({ hasImage }: { hasImage: boolean }) {
  const { saveProfileMedia } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const [bitmap, setBitmap] = useState<ImageBitmap>();
  const [crop, setCrop] = useState(centeredCrop);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const id = useId();

  useEffect(
    () => () => {
      generation.current += 1;
    },
    [],
  );
  useEffect(() => () => bitmap?.close(), [bitmap]);
  useEffect(() => {
    if (preview.current && bitmap) drawAvatar(preview.current, bitmap, crop);
  }, [bitmap, crop]);

  async function select(file: File) {
    const current = ++generation.current;
    setLoading(true);
    setError(undefined);
    setNotice(undefined);
    try {
      const image = await decodeAvatar(file);
      if (current !== generation.current) {
        image.close();
        return;
      }
      setCrop(centeredCrop);
      setBitmap(image);
    } catch (failure) {
      if (current === generation.current)
        setError(
          failure instanceof Error ? failure.message : 'Chưa đọc được ảnh.',
        );
    } finally {
      if (current === generation.current) setLoading(false);
    }
  }

  async function save(remove = false) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(undefined);
    setNotice(undefined);
    try {
      let file: File | null = null;
      if (!remove) {
        if (
          !bitmap ||
          !preview.current ||
          !drawAvatar(preview.current, bitmap, crop)
        )
          throw new Error('Chưa thể tạo bản xem trước.');
        file = await encodeAvatar(preview.current);
      }
      await saveProfileMedia('avatar', file);
      setBitmap(undefined);
      setNotice(remove ? 'Đã xóa ảnh đại diện.' : 'Đã lưu ảnh đại diện.');
    } catch (failure) {
      setError(toAppError(failure).message);
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }

  return (
    <div className="grid gap-2">
      <input
        ref={input}
        type="file"
        aria-label="Chọn ảnh đại diện"
        tabIndex={-1}
        className="sr-only"
        accept={avatarAccept}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) void select(file);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          ref={trigger}
          disabled={loading || pending}
          onClick={() => input.current?.click()}
        >
          Đổi ảnh đại diện
        </Button>
        {hasImage && (
          <ConfirmDialog
            trigger={
              <Button
                type="button"
                variant="ghost"
                disabled={loading || pending}
              >
                Xóa ảnh đại diện
              </Button>
            }
            title="Xóa ảnh đại diện?"
            description="Hồ sơ sẽ hiển thị ảnh đại diện mặc định."
            confirmLabel="Xóa ảnh"
            onConfirm={() => void save(true)}
          />
        )}
      </div>
      {loading && (
        <p role="status" className="text-sm text-muted-foreground">
          Đang đọc ảnh…
        </p>
      )}
      {!bitmap && pending && (
        <p role="status" className="text-sm text-muted-foreground">
          Đang xóa ảnh…
        </p>
      )}
      {!bitmap && error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      )}
      <Dialog
        open={Boolean(bitmap)}
        onOpenChange={(open) => {
          if (!open && !inFlight.current) {
            setBitmap(undefined);
            setError(undefined);
          }
        }}
      >
        <DialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus();
          }}
        >
          <DialogTitle>Cắt ảnh đại diện</DialogTitle>
          <DialogDescription>
            Dùng thanh trượt hoặc phím mũi tên để chỉnh vùng cắt vuông. Ảnh ban
            đầu vẫn hiển thị cho tới khi lưu thành công.
          </DialogDescription>
          <canvas
            ref={preview}
            width={avatarSize}
            height={avatarSize}
            role="img"
            aria-label="Xem trước ảnh đại diện"
            className="mx-auto aspect-square w-full max-w-56 rounded-lg border border-border"
          />
          <div className="grid gap-2">
            {(
              [
                ['zoom', 'Thu phóng', 1, 3, 0.05],
                ['x', 'Vị trí ngang', 0, 100, 1],
                ['y', 'Vị trí dọc', 0, 100, 1],
              ] as const
            ).map(([key, label, min, max, step]) => (
              <label
                key={key}
                htmlFor={`${id}-${key}`}
                className="grid gap-1 text-sm"
              >
                {label}
                <input
                  id={`${id}-${key}`}
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={crop[key]}
                  disabled={pending}
                  className="focus-ring w-full accent-primary"
                  onChange={(event) =>
                    setCrop({
                      ...crop,
                      [key]: event.currentTarget.valueAsNumber,
                    })
                  }
                />
              </label>
            ))}
          </div>
          {pending && (
            <p role="status" className="text-sm text-muted-foreground">
              Đang tải lên và kiểm tra ảnh…
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => {
                setBitmap(undefined);
                setError(undefined);
              }}
            >
              Hủy
            </Button>
            <Button
              type="button"
              disabled={pending}
              onClick={() => void save()}
            >
              {error ? 'Thử lại' : 'Lưu ảnh đại diện'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
