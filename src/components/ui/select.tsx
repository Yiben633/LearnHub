import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <div className="relative min-w-0">
      <select
        className={cn(
          'focus-ring min-h-11 w-full min-w-0 appearance-none rounded-xl border border-input bg-background py-2 pr-9 pl-3 text-base text-foreground focus:border-primary aria-invalid:border-danger disabled:bg-muted disabled:text-muted-foreground sm:text-sm',
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
