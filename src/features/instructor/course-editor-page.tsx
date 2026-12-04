import { useIsMutating, useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';

import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { isCourseId } from '@/features/courses/course-path';
import { levelLabels } from '@/features/courses/course-presentation';
import {
  authoringKeys,
  createAuthoringService,
} from '@/features/courses/services/authoring-service';
import { AppError } from '@/services/app-error';

import {
  instructorQueries,
  useAuthoringMutation,
  useInstructorId,
} from './authoring-queries';
import { reviewRequirements } from './authoring-schemas';
import {
  AuthoringError,
  AuthoringLoading,
  CourseStatusBadge,
} from './authoring-ui';
import { CourseForm } from './course-form';
import { CurriculumEditor } from './curriculum-editor';
import { courseStudentsPath, instructorCoursesPath } from './instructor-paths';
import { QuizEditor } from './quiz-editor';

function CourseEditor({ id }: { id: string }) {
  const account = useInstructorId();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get('tab');
  const activeTab =
    requestedTab === 'curriculum' || requestedTab === 'quiz'
      ? requestedTab
      : 'general';
  const owned = useQuery(instructorQueries.course(account, id));
  const categories = useQuery(instructorQueries.categories(account));
  const status = useRef<HTMLDivElement>(null);
  const pending =
    useIsMutating({ mutationKey: authoringKeys.account(account) }) > 0;
  const submit = useAuthoringMutation(account, id, 'submit', () =>
    createAuthoringService().submit(id),
  );
  const remove = useAuthoringMutation(account, id, 'delete-draft', () =>
    createAuthoringService().deleteDraft(id),
  );
  if (owned.isPending) return <AuthoringLoading />;
  if (owned.isError)
    return (
      <AuthoringError error={owned.error} retry={() => void owned.refetch()} />
    );
  const course = owned.data;
  const editable = course.status === 'draft' || course.status === 'rejected';
  const missing = reviewRequirements(course);

  return (
    <div className="grid gap-5">
      <header className="grid gap-3 rounded-xl border border-border bg-accent/40 p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 text-3xl font-bold wrap-anywhere">
            {course.title}
          </h1>
          <div
            ref={status}
            tabIndex={-1}
            role="status"
            aria-label="Trạng thái khóa học"
            className="focus-ring rounded-sm"
          >
            <CourseStatusBadge status={course.status} />
          </div>
        </div>
        {course.rejectionReason && (
          <p role="status" className="wrap-anywhere">
            Lý do từ chối: {course.rejectionReason}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to={courseStudentsPath(id)}>Xem học viên</Link>
          </Button>
          {editable && (
            <ConfirmDialog
              trigger={
                <Button disabled={pending || missing.length > 0}>
                  Gửi duyệt
                </Button>
              }
              title="Gửi khóa học để duyệt?"
              description="Nội dung đã lưu sẽ được gửi cho quản trị viên. Khóa sẽ ở chế độ chỉ đọc trong thời gian duyệt."
              confirmLabel="Xác nhận gửi duyệt"
              onConfirm={() =>
                submit.mutate(undefined, {
                  onSuccess: () => status.current?.focus(),
                })
              }
            />
          )}
          {course.status === 'draft' && course.reviewRound === 0 && (
            <ConfirmDialog
              trigger={
                <Button disabled={pending} variant="outline">
                  Xóa bản nháp
                </Button>
              }
              title="Xóa bản nháp?"
              description="Nội dung bản nháp chưa từng gửi duyệt sẽ bị xóa."
              confirmLabel="Xác nhận xóa bản nháp"
              onConfirm={() =>
                remove.mutate(undefined, {
                  onSuccess: () =>
                    void navigate(instructorCoursesPath, { replace: true }),
                })
              }
            />
          )}
        </div>
        {editable && (
          <p className="text-sm text-muted-foreground">
            {missing.length
              ? `Cần lưu thêm: ${missing.join(', ')}.`
              : 'Chỉ nội dung đã lưu được gửi duyệt.'}
          </p>
        )}
        {!editable && (
          <p className="text-sm text-muted-foreground">
            {course.status === 'published'
              ? 'Khóa đã xuất bản chỉ đọc. Quản trị viên có quyền lưu trữ.'
              : 'Nội dung khóa học hiện ở chế độ chỉ đọc.'}
          </p>
        )}
        {submit.isError && (
          <p role="alert" className="text-sm text-danger">
            {submit.error instanceof AppError &&
            submit.error.code === 'VALIDATION'
              ? 'Hãy kiểm tra bài học, tệp video, phụ đề và cấu hình quiz trước khi gửi duyệt.'
              : submit.error.message}
          </p>
        )}
        {remove.isError && (
          <p role="alert" className="text-sm text-danger">
            {remove.error.message}
          </p>
        )}
      </header>
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          const next = new URLSearchParams(params);
          if (value === 'general') next.delete('tab');
          else next.set('tab', value);
          setParams(next, { replace: true, preventScrollReset: true });
        }}
      >
        <TabsList aria-label="Chỉnh sửa khóa học">
          <TabsTrigger value="general">Thông tin chung</TabsTrigger>
          <TabsTrigger value="curriculum">Nội dung</TabsTrigger>
          <TabsTrigger value="quiz">Quiz</TabsTrigger>
        </TabsList>
        <TabsContent value="general">
          {editable ? (
            <CourseForm account={account} course={course} />
          ) : (
            <dl className="grid gap-2 rounded-xl border border-border bg-background p-4">
              <dt className="font-semibold">Mô tả khóa học</dt>
              <dd className="whitespace-pre-wrap wrap-anywhere">
                {course.description ?? 'Chưa có mô tả'}
              </dd>
              <dt className="font-semibold">Danh mục</dt>
              <dd>
                {categories.data?.find(({ id }) => id === course.categoryId)
                  ?.name ?? 'Chưa xác định'}
              </dd>
              <dt className="font-semibold">Trình độ</dt>
              <dd>{course.level ? levelLabels[course.level] : 'Chưa chọn'}</dd>
            </dl>
          )}
        </TabsContent>
        <TabsContent value="curriculum">
          <CurriculumEditor
            account={account}
            course={course}
            editable={editable}
          />
        </TabsContent>
        <TabsContent value="quiz">
          <QuizEditor account={account} course={course} editable={editable} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function CourseEditorPage() {
  const { id } = useParams();
  return isCourseId(id) ? (
    <CourseEditor key={id} id={id.toLowerCase()} />
  ) : (
    <AuthoringError error={new AppError('NOT_FOUND')} />
  );
}
