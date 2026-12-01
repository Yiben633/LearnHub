import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';

import { AdminShell } from '@/features/admin/admin-shell';
import { AccountLayout } from '@/features/auth/account-layout';
import { useAuth } from '@/features/auth/auth-context';
import { ProtectedRoute, RoleGuard } from '@/features/auth/auth-guards';
import { AuthCallbackPage } from '@/features/auth/pages/auth-callback-page';
import { CourseDetailPage } from '@/features/courses/pages/course-detail-page';
import { CoursesPage } from '@/features/courses/pages/courses-page';
import { HomePage } from '@/features/courses/pages/home-page';
import { createCoursePath } from '@/features/instructor/instructor-paths';
import { PublicLayout } from '@/layouts/public-layout';

import { ForbiddenPage, NotFoundPage } from './static-pages';

const DevUiKit = __LEARNHUB_UI_KIT_ENABLED__
  ? lazy(() => import('@/features/dev-ui/ui-kit-page'))
  : null;
const LoginPage = lazy(() =>
  import('@/features/auth/pages/auth-pages').then((pages) => ({
    default: pages.LoginPage,
  })),
);
const RegisterPage = lazy(() =>
  import('@/features/auth/pages/auth-pages').then((pages) => ({
    default: pages.RegisterPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import('@/features/auth/pages/password-recovery-pages').then((pages) => ({
    default: pages.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('@/features/auth/pages/password-recovery-pages').then((pages) => ({
    default: pages.ResetPasswordPage,
  })),
);
const ProfilePage = lazy(() =>
  import('@/features/auth/pages/profile-page').then((pages) => ({
    default: pages.ProfilePage,
  })),
);
const StudentDashboard = lazy(() =>
  import('@/features/lessons/pages/student-pages').then((pages) => ({
    default: pages.StudentDashboardPage,
  })),
);
const MyCourses = lazy(() =>
  import('@/features/lessons/pages/student-pages').then((pages) => ({
    default: pages.MyCoursesPage,
  })),
);
const StudentResults = lazy(() =>
  import('@/features/lessons/pages/student-pages').then((pages) => ({
    default: pages.StudentResultsPage,
  })),
);
const LessonPage = lazy(() =>
  import('@/features/lessons/pages/lesson-page').then((pages) => ({
    default: pages.LessonPage,
  })),
);
const QuizPage = lazy(() =>
  import('@/features/lessons/pages/quiz-page').then((pages) => ({
    default: pages.QuizPage,
  })),
);
const InstructorDashboard = lazy(() =>
  import('@/features/instructor/instructor-pages').then((pages) => ({
    default: pages.InstructorDashboardPage,
  })),
);
const InstructorCourses = lazy(() =>
  import('@/features/instructor/instructor-pages').then((pages) => ({
    default: pages.InstructorCoursesPage,
  })),
);
const CreateCourse = lazy(() =>
  import('@/features/instructor/instructor-pages').then((pages) => ({
    default: pages.CreateCoursePage,
  })),
);
const CourseStudents = lazy(() =>
  import('@/features/instructor/instructor-pages').then((pages) => ({
    default: pages.CourseStudentsPage,
  })),
);
const CourseEditor = lazy(() =>
  import('@/features/instructor/course-editor-page').then((pages) => ({
    default: pages.CourseEditorPage,
  })),
);
const AdminDashboard = lazy(() =>
  import('@/features/admin/admin-dashboard').then(({ AdminDashboardPage }) => ({
    default: AdminDashboardPage,
  })),
);
const AdminUsers = lazy(() =>
  import('@/features/admin/admin-lists').then(({ AdminUsersPage }) => ({
    default: AdminUsersPage,
  })),
);
const AdminCourses = lazy(() =>
  import('@/features/admin/admin-lists').then(({ AdminCoursesPage }) => ({
    default: AdminCoursesPage,
  })),
);
const AdminCategories = lazy(() =>
  import('@/features/admin/admin-lists').then(({ AdminCategoriesPage }) => ({
    default: AdminCategoriesPage,
  })),
);
const AdminReview = lazy(() =>
  import('@/features/admin/admin-review-page').then(({ AdminReviewPage }) => ({
    default: AdminReviewPage,
  })),
);

export function AppRoutes() {
  const { recoveryEnabled } = useAuth();
  return (
    <Routes>
      {DevUiKit && (
        <Route
          path="dev/ui-kit"
          element={
            <Suspense
              fallback={
                <main className="p-6" aria-busy="true">
                  Đang tải bộ giao diện…
                </main>
              }
            >
              <DevUiKit />
            </Suspense>
          }
        />
      )}
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/:courseId" element={<CourseDetailPage />} />
        <Route
          element={
            <Suspense fallback={<p role="status">Đang tải biểu mẫu…</p>}>
              <Outlet />
            </Suspense>
          }
        >
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          {recoveryEnabled && (
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
          )}
          {recoveryEnabled && (
            <Route path="reset-password" element={<ResetPasswordPage />} />
          )}
        </Route>
        <Route path="auth/callback" element={<AuthCallbackPage />} />
        <Route path="403" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AccountLayout />}>
          <Route
            path="profile"
            element={
              <Suspense fallback={<p role="status">Đang tải hồ sơ…</p>}>
                <ProfilePage />
              </Suspense>
            }
          />
          <Route element={<RoleGuard role="student" />}>
            <Route path="student">
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route
                path="dashboard"
                element={
                  <Suspense fallback={<p role="status">Đang tải tổng quan…</p>}>
                    <StudentDashboard />
                  </Suspense>
                }
              />
              <Route
                path="my-courses"
                element={
                  <Suspense fallback={<p role="status">Đang tải khóa học…</p>}>
                    <MyCourses />
                  </Suspense>
                }
              />
              <Route
                path="results"
                element={
                  <Suspense fallback={<p role="status">Đang tải kết quả…</p>}>
                    <StudentResults />
                  </Suspense>
                }
              />
            </Route>
            <Route
              path="learn/:courseId/:lessonId"
              element={
                <Suspense fallback={<p role="status">Đang tải bài học…</p>}>
                  <LessonPage />
                </Suspense>
              }
            />
            <Route
              path="quiz/:quizId"
              element={
                <Suspense fallback={<p role="status">Đang tải quiz…</p>}>
                  <QuizPage />
                </Suspense>
              }
            />
          </Route>
          <Route element={<RoleGuard role="instructor" />}>
            <Route
              path="instructor"
              element={
                <Suspense
                  fallback={<p role="status">Đang tải khu vực giảng viên…</p>}
                >
                  <Outlet />
                </Suspense>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<InstructorDashboard />} />
              <Route path="courses" element={<InstructorCourses />} />
              <Route path="courses/create" element={<CreateCourse />} />
              <Route
                path="courses/new"
                element={<Navigate to={createCoursePath} replace />}
              />
              <Route path="courses/:id/edit" element={<CourseEditor />} />
              <Route path="courses/:id/students" element={<CourseStudents />} />
            </Route>
          </Route>
          <Route element={<RoleGuard role="admin" />}>
            <Route
              path="admin"
              element={
                <Suspense
                  fallback={<p role="status">Đang tải khu vực quản trị…</p>}
                >
                  <AdminShell />
                </Suspense>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="courses/:id" element={<AdminReview />} />
              <Route path="categories" element={<AdminCategories />} />
            </Route>
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
