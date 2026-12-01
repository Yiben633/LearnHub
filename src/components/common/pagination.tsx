import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Fragment } from 'react';

import { Button } from '@/components/ui/button';

interface PaginationProps {
  label?: string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  label = 'Phân trang khóa học',
  page,
  pageCount,
  onPageChange,
}: PaginationProps) {
  if (pageCount < 2) return null;

  const current = Math.max(1, Math.min(page, pageCount));
  const pages = [...new Set([1, current - 1, current, current + 1, pageCount])]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((first, second) => first - second);

  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-center gap-2 sm:justify-between"
    >
      <p role="status" className="text-sm text-muted-foreground">
        Trang {current} / {pageCount}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          aria-label="Trang trước"
          aria-disabled={current <= 1}
          className="aria-disabled:opacity-50 aria-disabled:hover:bg-background"
          onClick={() => {
            if (current > 1) onPageChange(current - 1);
          }}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <div className="hidden items-center gap-1.5 sm:flex">
          {pages.map((value, index) => (
            <Fragment key={value}>
              {value - (pages[index - 1] ?? value) > 1 && (
                <span className="px-1 text-muted-foreground" aria-hidden="true">
                  …
                </span>
              )}
              <Button
                variant={value === current ? 'default' : 'ghost'}
                size="icon"
                aria-label={`Trang ${value}`}
                aria-current={value === current ? 'page' : undefined}
                onClick={() => {
                  if (value !== current) onPageChange(value);
                }}
              >
                {value}
              </Button>
            </Fragment>
          ))}
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label="Trang tiếp theo"
          aria-disabled={current >= pageCount}
          className="aria-disabled:opacity-50 aria-disabled:hover:bg-background"
          onClick={() => {
            if (current < pageCount) onPageChange(current + 1);
          }}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
