import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { createAttachmentService } from './attachment-service';

export function AttachmentDownload({
  course,
  lesson,
  path,
  name,
}: {
  course: string;
  lesson: string;
  path: string;
  name: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function download() {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const url = await createAttachmentService().sign(
        course,
        lesson,
        path,
        name,
      );
      window.location.assign(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không tải được tệp.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <li className="flex min-w-0 flex-wrap items-center gap-2">
      <Button
        variant="outline"
        disabled={loading}
        onClick={() => void download()}
      >
        {loading ? 'Đang chuẩn bị…' : 'Xem / tải tệp'}
      </Button>
      <span className="wrap-anywhere text-sm">{name}</span>
      {error && (
        <span role="alert" className="text-sm text-danger">
          {error}
        </span>
      )}
    </li>
  );
}
