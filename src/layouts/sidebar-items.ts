import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export interface SidebarItem {
  label: string;
  to: string;
  icon: LucideIcon;
  visual?: ReactNode;
}

export function getSidebarItem(
  items: readonly SidebarItem[],
  pathname: string,
  search: string,
) {
  const params = new URLSearchParams(search);
  return (
    items.find(({ to }) => {
      const [path, query] = to.split('?');
      return (
        path === pathname &&
        query &&
        Array.from(new URLSearchParams(query)).every(
          ([key, value]) => params.get(key) === value,
        )
      );
    }) ?? items.find(({ to }) => to === pathname)
  );
}
