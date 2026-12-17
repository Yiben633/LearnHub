import { Menu } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import {
  Breadcrumb,
  type BreadcrumbItem,
} from '@/components/common/breadcrumb';
import { Button } from '@/components/ui/button';
import { SiteBrand } from '@/components/common/site-brand';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

import { Sidebar, type SidebarItem } from './sidebar';

interface TopbarProps {
  breadcrumbs: readonly BreadcrumbItem[];
  items: readonly SidebarItem[];
  navigationLabel: string;
  actions?: ReactNode;
  showBrand?: boolean;
  opaque?: boolean;
}

export function Topbar({
  breadcrumbs,
  items,
  navigationLabel,
  actions,
  showBrand,
  opaque,
}: TopbarProps) {
  const [open, setOpen] = useState(false);
  const destination = useRef<string | null>(null);

  useEffect(() => {
    if (!window.matchMedia) return;
    const desktop = window.matchMedia('(min-width: 64rem)');
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <header
      className={cn(
        'portal-topbar flex min-h-16 flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-border px-4 py-2.5 sm:px-6 lg:px-8',
        opaque ? 'bg-background' : 'bg-background/95',
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="-ml-2 lg:hidden"
              aria-label="Mở menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent
            placement="left"
            onCloseAutoFocus={(event) => {
              const target = destination.current;
              destination.current = null;
              const focusTarget = target?.startsWith('#')
                ? target.slice(1)
                : target || window.matchMedia?.('(min-width: 64rem)').matches
                  ? 'main-content'
                  : null;
              const element =
                focusTarget && document.getElementById(focusTarget);
              if (element) {
                event.preventDefault();
                element.focus();
              }
            }}
          >
            <DialogTitle className="pr-12 text-lg font-semibold">
              Điều hướng
            </DialogTitle>
            <DialogDescription className="sr-only">
              Chọn một mục để chuyển đến nội dung tương ứng.
            </DialogDescription>
            <Sidebar
              items={items}
              label={navigationLabel}
              onNavigate={(target) => {
                destination.current = target;
                setOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>
        {showBrand ? <SiteBrand /> : <Breadcrumb items={breadcrumbs} />}
      </div>
      {actions}
    </header>
  );
}
