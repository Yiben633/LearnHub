import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { ErrorState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';

import { LearningLoading } from './learning-feedback';
import { learningQueries } from './learning-queries';

export function LessonVideo({
  account,
  course,
  lesson,
}: {
  account: string;
  course: string;
  lesson: string;
}) {
  const media = useQuery(learningQueries.media(account, course, lesson));
  const video = useRef<HTMLVideoElement>(null);
  const position = useRef(0);
  const [failedUrl, setFailedUrl] = useState<string>();
  const [revision, setRevision] = useState(0);

  async function renew() {
    position.current = video.current?.currentTime ?? position.current;
    setFailedUrl(undefined);
    const renewed = await media.refetch({ cancelRefetch: false });
    if (renewed.isSuccess) setRevision((previous) => previous + 1);
  }

  if (media.isPending) return <LearningLoading />;
  if (media.isError)
    return (
      <ErrorState
        title="Chưa tải được video"
        description={media.error.message}
        onRetry={() => void renew()}
      />
    );
  const { videoUrl, captionsUrl } = media.data;
  const failed = failedUrl === videoUrl;

  return (
    <div className="grid gap-3">
      <video
        key={revision}
        ref={video}
        aria-label="Video bài học"
        className="aspect-video w-full rounded-xl bg-black"
        controls
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
        src={videoUrl}
        onLoadedMetadata={(event) => {
          const element = event.currentTarget;
          if (position.current > 0) {
            element.currentTime = Number.isFinite(element.duration)
              ? Math.min(position.current, element.duration)
              : position.current;
            position.current = 0;
          }
        }}
        onError={() => setFailedUrl(videoUrl)}
      >
        {captionsUrl && (
          <track
            kind="captions"
            label="Tiếng Việt"
            srcLang="vi"
            src={captionsUrl}
            default
          />
        )}
      </video>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          Không phát được video. Hãy tải lại nguồn phát.
        </p>
      )}
      <Button
        variant="outline"
        disabled={media.isFetching}
        onClick={() => void renew()}
        className="justify-self-start"
      >
        {media.isFetching ? 'Đang tải nguồn…' : 'Tải lại nguồn phát'}
      </Button>
    </div>
  );
}
