import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';

import { EmptyState } from '@/components/common/feedback-state';
import { Pagination } from '@/components/common/pagination';
import { SearchInput } from '@/components/common/search-input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { CourseCard } from '@/features/courses/components/course-card';
import { cn } from '@/lib/utils';

import coverAtlas from './assets/course-covers.png';
import { previewCourses } from './fixtures';

const pageSize = 3;
const coverPositions = [
  'top-0 left-0',
  'top-0 -left-full',
  '-top-full left-0',
  '-top-full -left-full',
];

function normalizeSearch(value: string) {
  return value
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function CourseBrowser() {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [page, setPage] = useState(1);
  const levelSelect = useRef<HTMLSelectElement>(null);
  const keyword = normalizeSearch(query);
  const filtered = previewCourses.filter(
    (course) =>
      (!level || course.level === level) &&
      normalizeSearch(`${course.title} ${course.instructor}`).includes(keyword),
  );
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function resetFilters() {
    setQuery('');
    setLevel('');
    setPage(1);
    levelSelect.current?.focus();
  }

  return (
    <div className="grid gap-4">
      <div className="grid min-w-0 gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_minmax(10rem,14rem)]">
        <SearchInput
          label="Tìm khóa học"
          value={query}
          placeholder="Tên khóa học hoặc giảng viên"
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
        <Field label="Cấp độ">
          {(control) => (
            <Select
              {...control}
              ref={levelSelect}
              value={level}
              onChange={(event) => {
                setLevel(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Tất cả cấp độ</option>
              <option value="beginner">Cơ bản</option>
              <option value="intermediate">Trung cấp</option>
              <option value="advanced">Nâng cao</option>
            </Select>
          )}
        </Field>
      </div>
      <p className="text-sm text-muted-foreground" role="status">
        {filtered.length} khóa học
      </p>
      {visible.length ? (
        <div className="grid min-w-0 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              cover={
                <img
                  src={coverAtlas}
                  alt=""
                  className={cn(
                    'absolute h-[200%] w-[200%] max-w-none',
                    coverPositions[course.coverIndex],
                  )}
                />
              }
              action={
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="compact"
                      className="-ml-3 text-primary"
                      aria-label={`Xem chi tiết ${course.title}`}
                    >
                      Xem chi tiết{' '}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogTitle className="pr-12 text-lg font-semibold">
                      {course.title}
                    </DialogTitle>
                    <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                      {course.description}
                    </DialogDescription>
                    <p className="text-sm">Giảng viên · {course.instructor}</p>
                    <div className="flex justify-end">
                      <DialogClose asChild>
                        <Button variant="outline">Quay lại danh sách</Button>
                      </DialogClose>
                    </div>
                  </DialogContent>
                </Dialog>
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Không tìm thấy khóa học"
          description="Hãy đổi từ khóa hoặc chọn cấp độ khác."
          action={
            <Button variant="outline" onClick={resetFilters}>
              Xóa bộ lọc
            </Button>
          }
        />
      )}
      <Pagination
        page={page}
        pageCount={Math.ceil(filtered.length / pageSize)}
        onPageChange={setPage}
      />
    </div>
  );
}
