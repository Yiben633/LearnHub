import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumb({ items }: { items: readonly BreadcrumbItem[] }) {
  return (
    <nav aria-label="Đường dẫn" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
        {items.map(({ label, to }, index) => (
          <li
            key={`${index}-${label}`}
            className="inline-flex min-w-0 items-center gap-1.5"
          >
            {index > 0 && (
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            {index === items.length - 1 ? (
              <span
                className="font-semibold wrap-anywhere text-foreground"
                aria-current="page"
              >
                {label}
              </span>
            ) : to ? (
              <Link
                to={to}
                className="focus-ring rounded-sm underline-offset-4 hover:underline"
              >
                {label}
              </Link>
            ) : (
              <span>{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
