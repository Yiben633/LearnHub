import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router';
import { cn } from '../../lib/utils.ts';

export function SiteBrand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      className={cn(
        'focus-ring inline-flex min-h-11 w-fit items-center gap-2.5 rounded-md font-display text-xl font-extrabold tracking-tight',
        inverse ? 'text-white' : 'text-foreground',
      )}
      to="/"
    >
      <span
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-lg',
          inverse
            ? 'bg-white text-indigo-700'
            : 'bg-primary text-primary-foreground',
        )}
      >
        <GraduationCap className="size-5" aria-hidden="true" />
      </span>
      LearnHub
    </Link>
  );
}
