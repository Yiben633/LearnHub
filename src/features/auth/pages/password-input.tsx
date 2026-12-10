import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function PasswordInput({
  visibilityLabel,
  ...props
}: ComponentProps<typeof Input> & { visibilityLabel: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
        className="flex-1"
      />
      <Button
        type="button"
        variant="outline"
        aria-controls={props.id}
        aria-label={visibilityLabel}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </Button>
    </div>
  );
}
