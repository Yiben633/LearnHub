import { BookOpen } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

interface CourseCoverProps {
  imageUrl?: string;
  alt?: string;
  eager?: boolean;
  className?: string;
}

export function CourseCover({
  imageUrl,
  alt = '',
  eager = false,
  className,
}: CourseCoverProps) {
  const [failedImage, setFailedImage] = useState<string>();

  return (
    <div className={cn('aspect-[3/2] overflow-hidden bg-accent', className)}>
      {imageUrl && failedImage !== imageUrl ? (
        <img
          src={imageUrl}
          alt={alt}
          className="size-full object-cover"
          loading={eager ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailedImage(imageUrl)}
        />
      ) : (
        <div
          className="course-cover-placeholder grid size-full place-items-center"
          data-slot="course-cover-fallback"
        >
          <span className="grid size-19 place-items-center rounded-2xl border border-white/70 bg-white/75 text-primary shadow-sm shadow-indigo-950/10">
            <BookOpen className="size-9" aria-hidden="true" />
          </span>
        </div>
      )}
    </div>
  );
}
