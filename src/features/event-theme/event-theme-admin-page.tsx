import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Button } from '@/components/ui/button';
import { toAppError } from '@/services/app-error';

import {
  eventThemeIds,
  eventThemePresets,
  type EventThemeId,
} from './event-theme-model';
import { useEventTheme } from './event-theme-context';
import { setEventTheme } from './event-theme-service';
import { EventDecorationLayer } from './event-decoration-layer';

export function EventThemeAdminPage() {
  const { settings, loading, fetching, error, connected, retry, accept } =
    useEventTheme();
  const [preview, setPreview] = useState<EventThemeId>('default');
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('light');
  const [message, setMessage] = useState<string>();
  const mutation = useMutation({
    mutationFn: (theme: EventThemeId) => setEventTheme(theme, settings.version),
    onSuccess: (saved) => {
      accept(saved);
      setMessage(
        `Đã lưu giao diện ${eventThemePresets[saved.activeTheme].name}.`,
      );
    },
    onError: (failure) => {
      setMessage(toAppError(failure).message);
      retry();
    },
  });
  const canSave =
    !loading && !error && !mutation.isPending && settings.version > 0;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Giao diện sự kiện</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Admin kích hoạt thủ công cho khu vực Học viên và Giảng viên.
          </p>
        </div>
        {settings.activeTheme !== 'default' && (
          <ConfirmDialog
            trigger={
              <Button variant="outline" disabled={!canSave}>
                Tắt sự kiện
              </Button>
            }
            title="Tắt giao diện sự kiện?"
            description="Trở về giao diện LearnHub mặc định cho toàn bộ học viên và giảng viên."
            confirmLabel="Tắt sự kiện"
            onConfirm={() => mutation.mutate('default')}
          />
        )}
      </div>

      <div className="rounded-xl border border-border bg-card p-4 text-sm">
        {loading ? (
          <p role="status">Đang tải cấu hình từ máy chủ…</p>
        ) : error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3">
            <span>Chưa tải được giao diện sự kiện.</span>
            <Button variant="outline" onClick={retry}>
              Thử lại
            </Button>
          </div>
        ) : (
          <>
            <p>
              Đang hoạt động:{' '}
              <strong>{eventThemePresets[settings.activeTheme].name}</strong>
            </p>
            <p className="mt-1 text-muted-foreground">
              Cập nhật:{' '}
              {settings.updatedAt
                ? new Date(settings.updatedAt).toLocaleString('vi-VN')
                : 'Chưa có'}{' '}
              · Phiên bản {settings.version}
            </p>
            <p className="mt-1 text-muted-foreground">
              {connected
                ? 'Realtime đang kết nối'
                : 'Realtime chưa kết nối; hệ thống kiểm tra lại định kỳ'}
              {fetching ? ' · Đang đồng bộ…' : ''}
            </p>
          </>
        )}
      </div>

      {message && (
        <p
          role={mutation.isError ? 'alert' : 'status'}
          className={mutation.isError ? 'text-danger' : 'text-muted-foreground'}
        >
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {eventThemeIds.map((id) => {
          const preset = eventThemePresets[id];
          const active = !loading && !error && settings.activeTheme === id;
          return (
            <article
              key={id}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div
                className="event-preview flex h-36 items-center justify-center"
                data-event-theme={id}
                style={
                  { '--event-accent': preset.accent } as React.CSSProperties
                }
              >
                <span
                  aria-hidden="true"
                  className="relative text-6xl"
                  style={{ color: preset.accent }}
                >
                  {preset.symbol}
                </span>
              </div>
              <div className="grid gap-3 p-4">
                <div>
                  <h2 className="font-semibold">{preset.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {preset.detail}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Màu nhấn: {preset.accent}
                  </p>
                </div>
                {active && (
                  <p className="text-sm font-semibold text-primary">
                    Đang hoạt động
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setPreview(id)}>
                    Xem trước {preset.name}
                  </Button>
                  {!active && (
                    <ConfirmDialog
                      trigger={<Button disabled={!canSave}>Kích hoạt</Button>}
                      title="Xác nhận giao diện sự kiện"
                      description={`Áp dụng giao diện ${preset.name} cho toàn bộ học viên và giảng viên?`}
                      confirmLabel="Xác nhận kích hoạt"
                      destructive={false}
                      onConfirm={() => mutation.mutate(id)}
                    />
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section aria-label="Khung xem trước" className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">
            Xem trước: {eventThemePresets[preview].name}
          </h2>
          <div className="flex gap-2">
            <Button
              size="compact"
              variant={previewMode === 'light' ? 'default' : 'outline'}
              onClick={() => setPreviewMode('light')}
            >
              Sáng
            </Button>
            <Button
              size="compact"
              variant={previewMode === 'dark' ? 'default' : 'outline'}
              onClick={() => setPreviewMode('dark')}
            >
              Tối
            </Button>
          </div>
        </div>
        <div
          className="event-preview min-h-44 rounded-2xl border border-border p-6"
          data-event-theme={preview}
          data-event-cursor={preview}
          style={
            {
              colorScheme: previewMode,
              '--event-accent': eventThemePresets[preview].accent,
            } as React.CSSProperties
          }
        >
          <EventDecorationLayer theme={preview} effectsEnabled />
          <div className="relative grid gap-2">
            <span
              aria-hidden="true"
              className="text-3xl"
              style={{ color: eventThemePresets[preview].accent }}
            >
              {eventThemePresets[preview].symbol}
            </span>
            <p className="font-semibold">Bài học của tôi</p>
            <p className="text-sm">
              Nội dung học tập và điều khiển vẫn rõ ràng.
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Xem trước chỉ thay đổi khung này; chưa lưu cấu hình toàn hệ thống.
        </p>
      </section>
    </div>
  );
}
