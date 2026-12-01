import * as ToastPrimitive from '@radix-ui/react-toast';
import { CheckCircle2, CircleAlert, X } from 'lucide-react';

import { Button } from '@/components/ui/button';

export const ToastProvider = ToastPrimitive.Provider;

interface ToastProps {
  title: string;
  description?: string;
  open: boolean;
  tone?: 'success' | 'error';
  onOpenChange: (open: boolean) => void;
}

export function Toast({
  title,
  description,
  open,
  onOpenChange,
  tone = 'success',
}: ToastProps) {
  return (
    <ToastPrimitive.Root
      open={open}
      onOpenChange={onOpenChange}
      className="flex items-start gap-3 rounded-xl border border-border bg-background p-4 text-foreground shadow-lg"
    >
      {tone === 'error' ? (
        <CircleAlert
          className="mt-1 size-5 shrink-0 text-danger"
          aria-hidden="true"
        />
      ) : (
        <CheckCircle2
          className="mt-1 size-5 shrink-0 text-success"
          aria-hidden="true"
        />
      )}
      <div className="min-w-0 flex-1">
        <ToastPrimitive.Title className="text-sm font-semibold">
          {title}
        </ToastPrimitive.Title>
        {description && (
          <ToastPrimitive.Description className="mt-1 text-sm wrap-anywhere text-muted-foreground">
            {description}
          </ToastPrimitive.Description>
        )}
      </div>
      <ToastPrimitive.Close asChild>
        <Button
          size="icon"
          variant="ghost"
          className="size-9 min-h-9"
          aria-label="Đóng thông báo"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

export function ToastViewport() {
  return (
    <ToastPrimitive.Viewport
      label="Thông báo ({hotkey})"
      className="focus-ring fixed right-4 bottom-4 z-[60] m-0 grid w-[min(24rem,calc(100%-2rem))] list-none gap-2 rounded-xl p-0"
    />
  );
}
