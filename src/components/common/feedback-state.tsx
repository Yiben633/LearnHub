import { CircleAlert, Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

function FeedbackState({
  title,
  description,
  action,
  error = false,
}: StateProps & { error?: boolean }) {
  const Icon = error ? CircleAlert : Inbox;

  return (
    <div className="grid justify-items-center gap-3 rounded-xl border border-border bg-background px-4 py-7 text-center">
      <div
        className={cn(
          'grid size-10 place-items-center rounded-full',
          error ? 'bg-danger-surface text-danger' : 'bg-accent text-primary',
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div role={error ? 'alert' : undefined}>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState(props: StateProps) {
  return <FeedbackState {...props} />;
}

export function ErrorState({
  onRetry,
  ...content
}: Omit<StateProps, 'action'> & { onRetry?: () => void }) {
  return (
    <FeedbackState
      {...content}
      error
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Thử lại
          </Button>
        )
      }
    />
  );
}
