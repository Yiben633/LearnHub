import type { LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router';

import { cn } from '@/lib/utils';

export interface SidebarItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface SidebarProps {
  items: readonly SidebarItem[];
  label: string;
  onNavigate?: (target: string) => void;
}

export function Sidebar({ items, label, onNavigate }: SidebarProps) {
  const itemClass =
    'focus-ring flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-primary';

  return (
    <nav aria-label={label} className="min-w-0">
      <p className="mb-2 px-3 text-xs font-semibold tracking-wide text-muted-foreground">
        {label}
      </p>
      <ul className="grid gap-1">
        {items.map(({ label, to, icon: Icon }) => (
          <li key={to}>
            {to.startsWith('#') ? (
              <a
                href={to}
                onClick={() => onNavigate?.(to)}
                className={cn(itemClass, 'text-foreground')}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
              </a>
            ) : (
              <NavLink
                to={to}
                end
                onClick={() => onNavigate?.(to)}
                className={itemClass}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {label}
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
