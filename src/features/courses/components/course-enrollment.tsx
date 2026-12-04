import { Link, useLocation } from 'react-router';

import { ErrorState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/features/auth/auth-context';
import {
  lessonPath,
  studentCoursesPath,
} from '@/features/lessons/learning-paths';

import { coursePath } from '../course-path';
import { useCourseEnrollment } from '../hooks/use-course-enrollment';

function StudentEnrollment({
  accountId,
  courseId,
}: {
  accountId: string;
  courseId: string;
}) {
  const { lookup, enroll, startEnrollment } = useCourseEnrollment(
    accountId,
    courseId,
  );

  if (lookup.isPending)
    return (
      <div aria-busy="true">
        <p role="status" className="sr-only">
          Đang kiểm tra ghi danh…
        </p>
        <Skeleton className="h-11" />
      </div>
    );
  if (lookup.isError)
    return (
      <ErrorState
        title="Chưa kiểm tra được ghi danh"
        description={lookup.error.message}
        onRetry={() => void lookup.refetch()}
      />
    );
  if (lookup.data) {
    const resume = lookup.data.resumeLessonId;
    return (
      <div className="grid gap-3">
        <p role="status" className="text-sm font-semibold text-success">
          Bạn đã ghi danh.
        </p>
        <Button asChild>
          <Link to={resume ? lessonPath(courseId, resume) : studentCoursesPath}>
            {resume ? 'Tiếp tục học' : 'Khóa học của tôi'}
          </Link>
        </Button>
        {!resume && (
          <p className="text-sm text-muted-foreground">Khóa học chưa có bài.</p>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <Button disabled={enroll.isPending} onClick={startEnrollment}>
        {enroll.isPending ? 'Đang ghi danh…' : 'Ghi danh miễn phí'}
      </Button>
      {enroll.isError && (
        <p role="alert" className="text-sm text-danger">
          {enroll.error.message}
        </p>
      )}
    </div>
  );
}

export function CourseEnrollment({ courseId }: { courseId: string }) {
  const { state, recoveryEnabled, retryProfile } = useAuth();
  const { search, hash } = useLocation();

  if (state.status === 'authenticated') {
    if (state.profile.role !== 'student')
      return (
        <p className="text-sm text-muted-foreground">
          Khóa học này dành cho học viên ghi danh.
        </p>
      );

    return (
      <StudentEnrollment
        key={`${state.user.id}:${courseId}`}
        accountId={state.user.id}
        courseId={courseId}
      />
    );
  }
  if (state.status === 'anonymous')
    return (
      <Button asChild className="w-full">
        <Link
          to="/login"
          state={{ next: coursePath(courseId) + search + hash }}
        >
          Đăng nhập để ghi danh
        </Link>
      </Button>
    );
  if (state.status === 'recovering')
    return (
      <Button asChild className="w-full">
        <Link to={recoveryEnabled ? '/reset-password' : '/auth/callback'}>
          Hoàn tất khôi phục tài khoản
        </Link>
      </Button>
    );
  if (state.status === 'blocked' || state.status === 'unverified')
    return (
      <Button asChild className="w-full">
        <Link to={state.status === 'blocked' ? '/account-blocked' : '/login'}>
          Kiểm tra tài khoản
        </Link>
      </Button>
    );
  if (state.status === 'error')
    return (
      <ErrorState
        title="Chưa tải được hồ sơ"
        description={state.message}
        onRetry={retryProfile}
      />
    );
  if (state.status === 'unavailable')
    return (
      <p className="text-sm text-muted-foreground">
        Chưa cấu hình kết nối Supabase.
      </p>
    );

  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Đang xác thực…
      </p>
      <Skeleton className="h-11" />
    </div>
  );
}
