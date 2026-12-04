import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'focus-ring min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:border-primary aria-invalid:border-danger disabled:bg-muted disabled:text-muted-foreground sm:text-sm',
        className,
      )}
      {...props}
    />
  );
}
