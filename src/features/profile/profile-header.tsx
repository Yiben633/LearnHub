import { useRef, useState } from 'react';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';
import { toAppError } from '@/services/app-error';

import { AvatarImage, ProfileMediaImage } from './avatar-image';
import { AvatarUploader } from './avatar-uploader';
import type { PrivateProfile } from './private-profile-service';

export function ProfileHeader({
  record,
  name,
  fallbackName,
  avatarPath,
}: {
  record?: PrivateProfile;
  name?: string;
  fallbackName: string;
  avatarPath?: string | null;
}) {
  const path = avatarPath === undefined ? record?.avatarPath : avatarPath;

  return (
    <section className="portal-panel overflow-hidden" aria-label="Ảnh hồ sơ">
      {record && record.role !== 'admin' && (
        <div className="relative h-28 overflow-hidden bg-accent sm:h-40">
          <ProfileMediaImage path={record.coverPath} alt="" />
        </div>
      )}
      <div className="grid items-start gap-4 p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-6">
        <AvatarImage
          path={path}
          name={fallbackName}
          className="size-20 text-xl"
        />
        <div className="grid min-w-0 gap-3">
          {name && <h2 className="text-xl font-bold break-words">{name}</h2>}
          {record && <AvatarUploader hasImage={Boolean(path)} />}
          {record && record.role !== 'admin' && (
            <CoverUploader hasImage={Boolean(record.coverPath)} />
          )}
        </div>
      </div>
    </section>
  );
}

function CoverUploader({ hasImage }: { hasImage: boolean }) {
  const { saveProfileMedia } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const running = useRef(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string }>();
  const label = 'ảnh bìa';

  async function save(file: File | null) {
    if (running.current) return;
    if (
      file &&
      (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
        !file.size ||
        file.size > 3 * 1024 * 1024)
    ) {
      setFeedback({
        error: true,
        text: 'Chọn ảnh JPEG, PNG hoặc WebP, tối đa 3 MB.',
      });
      return;
    }
    running.current = true;
    setPending(true);
    setFeedback(undefined);
    try {
      await saveProfileMedia('cover', file);
      setFeedback({
        error: false,
        text: file ? `Đã lưu ${label}.` : `Đã xóa ${label}.`,
      });
    } catch (error) {
      setFeedback({ error: true, text: toAppError(error).message });
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return (
    <div className="grid gap-2">
      <input
        type="file"
        ref={input}
        hidden
        accept="image/jpeg,image/png,image/webp"
        aria-label={`Chọn ${label}`}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) void save(file);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => input.current?.click()}
        >
          {pending ? 'Đang lưu ảnh…' : `Đổi ${label}`}
        </Button>
        {hasImage && (
          <ConfirmDialog
            trigger={
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
              >{`Xóa ${label}`}</Button>
            }
            title={`Xóa ${label}?`}
            description="Ảnh sẽ được gỡ khỏi hồ sơ."
            confirmLabel="Xóa ảnh"
            onConfirm={() => void save(null)}
          />
        )}
      </div>
      {feedback && (
        <p
          role={feedback.error ? 'alert' : 'status'}
          className={
            feedback.error
              ? 'text-sm text-danger'
              : 'text-sm text-muted-foreground'
          }
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
