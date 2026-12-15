import { Link, useLocation } from 'react-router';

import { cn } from '@/lib/utils';

import { getSidebarItem, type SidebarItem } from './sidebar-items';

export type { SidebarItem } from './sidebar-items';

interface SidebarProps {
  items: readonly SidebarItem[];
  label: string;
  onNavigate?: (target: string) => void;
  horizontal?: boolean;
  inverse?: boolean;
}

export function Sidebar({
  items,
  label,
  onNavigate,
  horizontal,
  inverse = false,
}: SidebarProps) {
  const { pathname, search } = useLocation();
  const active = getSidebarItem(items, pathname, search);
  const itemClass = cn(
    'focus-ring flex min-h-11 items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none',
    inverse
      ? 'text-indigo-100 hover:bg-white/15 hover:text-white aria-[current=page]:border-white/30 aria-[current=page]:bg-white/20 aria-[current=page]:font-semibold aria-[current=page]:text-white'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:border-primary/15 aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-primary',
  );

  return (
    <nav aria-label={label} className="min-w-0">
      {!horizontal && (
        <p
          className={cn(
            'mb-3 px-3 text-xs font-semibold tracking-wide',
            inverse ? 'text-indigo-100' : 'text-muted-foreground',
          )}
        >
          {label}
        </p>
      )}
      <ul className={horizontal ? 'flex flex-wrap gap-1' : 'grid gap-1'}>
        {items.map(({ label, to, icon: Icon, visual }) => (
          <li key={to}>
            {to.startsWith('#') ? (
              <a
                href={to}
                onClick={() => onNavigate?.(to)}
                className={cn(itemClass, 'text-foreground')}
              >
                {visual ?? (
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                )}
                {label}
              </a>
            ) : (
              <Link
                to={to}
                aria-current={to === active?.to ? 'page' : undefined}
                onClick={() => onNavigate?.(to)}
                className={itemClass}
              >
                {visual ?? (
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                )}
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
