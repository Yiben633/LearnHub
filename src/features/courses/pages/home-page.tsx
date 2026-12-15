import { ChevronRight, FolderOpen } from 'lucide-react';
import { Link } from 'react-router';

import { EmptyState, ErrorState } from '@/components/common/feedback-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/features/auth/auth-context';
import { dashboardPath } from '@/features/auth/redirects';

import heroImage from '../assets/learnhub-study-hero.jpg';
import heroSmall from '../assets/learnhub-study-hero-480.webp';
import heroMedium from '../assets/learnhub-study-hero-768.webp';
import heroLarge from '../assets/learnhub-study-hero-1120.webp';
import {
  CatalogCourseGrid,
  CatalogGridSkeleton,
} from '../components/catalog-course-grid';
import { PublicMetadata } from '../components/public-metadata';
import {
  HomeCategoriesHeading,
  homeDescription,
  HomeHero,
} from '../components/home-hero';
import { useCatalogCategories, useCatalogCourses } from '../hooks/use-catalog';

export function HomePage() {
  const { state } = useAuth();
  const categories = useCatalogCategories();
  const featured = useCatalogCourses({ page: 1, pageSize: 3, sort: 'newest' });

  return (
    <div className="grid gap-12 sm:gap-16">
      <PublicMetadata
        title="Học kỹ năng thực chiến miễn phí theo lộ trình rõ ràng"
        description={homeDescription}
        image={heroImage}
      />
      <HomeHero
        image={heroLarge}
        imageSet={`${heroSmall} 480w, ${heroMedium} 768w, ${heroLarge} 1120w`}
        dashboardTo={
          state.status === 'authenticated'
            ? dashboardPath(state.profile.role)
            : undefined
        }
      />

      <section aria-labelledby="course-categories" className="grid gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <HomeCategoriesHeading />
            <p className="mt-1 text-sm text-muted-foreground">
              Chọn lĩnh vực bạn muốn bắt đầu học ngay hôm nay.
            </p>
          </div>
          <Link
            to="/courses"
            className="focus-ring rounded-sm text-sm font-semibold text-primary hover:underline"
          >
            Xem tất cả danh mục
          </Link>
        </div>
        {categories.isPending ? (
          <div className="grid gap-3 sm:grid-cols-3" aria-busy="true">
            <span className="sr-only" role="status">
              Đang tải danh mục…
            </span>
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : categories.isError ? (
          <ErrorState
            title="Chưa tải được danh mục"
            description={categories.error.message}
            onRetry={() => void categories.refetch()}
          />
        ) : categories.data.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.data.map(({ id, name }) => (
              <li key={id} className="min-w-0">
                <Link
                  to={{
                    pathname: '/courses',
                    search: new URLSearchParams({ category: id }).toString(),
                  }}
                  className="lms-panel focus-ring flex h-full items-center gap-3 p-5 text-sm font-semibold wrap-anywhere transition-colors hover:border-primary/50 hover:bg-accent/70 motion-reduce:transition-none"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                    <FolderOpen size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">{name}</span>
                  <ChevronRight
                    size={15}
                    className="shrink-0 text-primary"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Chưa có danh mục"
            description="Các danh mục sẽ hiện khi có khóa học đã xuất bản."
          />
        )}
      </section>

      <section aria-labelledby="featured-courses" className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="featured-courses"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            Khóa học mới xuất bản
          </h2>
          <Button asChild variant="outline">
            <Link to="/courses">Xem tất cả khóa học</Link>
          </Button>
        </div>
        {featured.isPending ? (
          <CatalogGridSkeleton />
        ) : featured.isError ? (
          <ErrorState
            title="Chưa tải được khóa học nổi bật"
            description={featured.error.message}
            onRetry={() => void featured.refetch()}
          />
        ) : featured.data.items.length ? (
          <CatalogCourseGrid courses={featured.data.items} />
        ) : (
          <EmptyState
            title="Chưa có khóa học nổi bật"
            description="Các khóa học mới sẽ xuất hiện sau khi được xuất bản."
          />
        )}
      </section>

      {state.status === 'anonymous' && (
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-primary px-6 py-7 text-primary-foreground sm:px-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Bắt đầu học miễn phí
            </h2>
            <p className="mt-2 text-sm">
              Tạo tài khoản học viên để ghi danh vào khóa học bạn chọn.
            </p>
          </div>
          <Button asChild variant="outline" className="text-primary">
            <Link to="/register/student">Đăng ký học viên</Link>
          </Button>
        </section>
      )}
      {state.status === 'authenticated' && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-accent/55 px-6 py-7">
          <h2 className="text-xl font-semibold">Khu vực của bạn</h2>
          <Button asChild>
            <Link to={dashboardPath(state.profile.role)}>Mở tổng quan</Link>
          </Button>
        </section>
      )}
    </div>
  );
}
