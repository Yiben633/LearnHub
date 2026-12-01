import { useRef } from 'react';

import { EmptyState, ErrorState } from '@/components/common/feedback-state';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';

import {
  CatalogCourseGrid,
  CatalogGridSkeleton,
} from '../components/catalog-course-grid';
import { PublicMetadata } from '../components/public-metadata';
import { levelLabels } from '../course-presentation';
import { useCatalogCategories, useCatalogCourses } from '../hooks/use-catalog';
import { useCourseFilters } from '../hooks/use-course-filters';

const description =
  'Tìm khóa học miễn phí theo chủ đề và trình độ phù hợp với bạn.';

export function CoursesPage() {
  const {
    filters,
    searchText,
    setSearchText,
    updateFilter,
    goToPage,
    clearFilters,
  } = useCourseFilters();
  const courses = useCatalogCourses(filters);
  const categories = useCatalogCategories();
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const page = courses.data;
  const hasFilters = Boolean(
    searchText ||
    filters.categoryId ||
    filters.level ||
    filters.sort !== 'newest',
  );

  function changePage(next: number) {
    resultHeading.current?.focus();
    goToPage(next);
  }

  return (
    <div className="grid gap-8">
      <PublicMetadata title="Khóa học" description={description} />
      <header className="rounded-3xl border border-border bg-gradient-to-br from-accent/90 to-background p-6 sm:p-10">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Khóa học
        </h1>
        <p className="mt-3 max-w-prose text-base text-muted-foreground">
          {description}
        </p>
      </header>

      <section
        aria-label="Bộ lọc khóa học"
        className="rounded-2xl border border-border bg-background p-4 sm:p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
          <SearchInput
            label="Tìm khóa học"
            placeholder="Nhập tên khóa học"
            value={searchText}
            onChange={setSearchText}
          />
          <Field label="Danh mục">
            {(props) => (
              <Select
                {...props}
                value={filters.categoryId ?? ''}
                onChange={(event) =>
                  updateFilter('category', event.target.value)
                }
              >
                <option value="">Tất cả danh mục</option>
                {filters.categoryId &&
                  !categories.data?.some(
                    ({ id }) => id === filters.categoryId,
                  ) && (
                    <option value={filters.categoryId}>Danh mục đã chọn</option>
                  )}
                {categories.data?.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Trình độ">
            {(props) => (
              <Select
                {...props}
                value={filters.level ?? ''}
                onChange={(event) => updateFilter('level', event.target.value)}
              >
                <option value="">Tất cả trình độ</option>
                {Object.entries(levelLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Sắp xếp">
            {(props) => (
              <Select
                {...props}
                value={filters.sort}
                onChange={(event) => updateFilter('sort', event.target.value)}
              >
                <option value="newest">Mới nhất</option>
                <option value="title_asc">Tên A–Z</option>
              </Select>
            )}
          </Field>
        </div>
        {categories.isError && !courses.isError && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p role="alert" className="text-sm text-danger">
              Chưa tải được danh mục.
            </p>
            <Button variant="outline" onClick={() => void categories.refetch()}>
              Tải lại danh mục
            </Button>
          </div>
        )}
      </section>

      <section aria-labelledby="catalog-results" className="grid gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            ref={resultHeading}
            id="catalog-results"
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight"
          >
            Kết quả
          </h2>
          <p role="status" className="text-sm text-muted-foreground">
            {page && `${page.total.toLocaleString('vi-VN')} khóa học`}
          </p>
        </div>
        {courses.isPending ? (
          <CatalogGridSkeleton />
        ) : courses.isError ? (
          <ErrorState
            title="Chưa tải được khóa học"
            description={courses.error.message}
            onRetry={() => {
              resultHeading.current?.focus();
              void courses.refetch();
            }}
          />
        ) : page && page.items.length ? (
          <>
            <CatalogCourseGrid courses={page.items} />
            <Pagination
              page={page.page}
              pageCount={Math.ceil(page.total / page.pageSize)}
              onPageChange={changePage}
            />
          </>
        ) : (
          <EmptyState
            title={
              page && page.page > 1 && page.total > 0
                ? 'Trang này không có khóa học'
                : 'Không tìm thấy khóa học'
            }
            description={
              hasFilters
                ? 'Hãy thử từ khóa hoặc bộ lọc khác.'
                : 'Danh mục sẽ hiển thị các khóa học đã xuất bản.'
            }
            action={
              page && page.page > 1 && page.total > 0 ? (
                <Button variant="outline" onClick={() => changePage(1)}>
                  Về trang 1
                </Button>
              ) : hasFilters ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    resultHeading.current?.focus();
                    clearFilters();
                  }}
                >
                  Xóa bộ lọc
                </Button>
              ) : undefined
            }
          />
        )}
      </section>
    </div>
  );
}
