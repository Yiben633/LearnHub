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
          className="grid size-full place-items-center bg-gradient-to-br from-accent to-primary/15"
          data-slot="course-cover-fallback"
        >
          <BookOpen className="size-12 text-primary" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
