import { Compass } from 'lucide-react';
import { Link } from 'react-router';

import { Button } from '../../../components/ui/button.tsx';
import { heroImageSizes } from '../hero-image-sizes.ts';

export const homeDescription =
  'Khám phá các khóa học tiếng Việt từ cơ bản đến nâng cao, theo dõi tiến độ từng bài học và kiểm tra kiến thức qua quiz trực tuyến.';

export function HomeHero({
  image,
  imageSet,
  dashboardTo,
}: {
  image: string;
  imageSet: string;
  dashboardTo?: string;
}) {
  return (
    <section className="grid items-center gap-8 rounded-[1.25rem] border border-border bg-accent px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-2 lg:gap-10 lg:px-12 lg:py-12">
      <div className="min-w-0">
        <p className="mb-3 text-sm font-bold tracking-wide text-primary uppercase">
          Học tập cùng LearnHub
        </p>
        <h1 className="max-w-[19ch] font-display text-[clamp(1.875rem,4.5vw,2.5rem)] leading-[1.2] font-extrabold tracking-[-0.02em] text-foreground">
          Học kỹ năng thực chiến miễn phí theo lộ trình rõ ràng
        </h1>
        <p className="mt-5 max-w-[55ch] text-base leading-relaxed text-muted-foreground">
          {homeDescription}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/courses">
              <Compass className="size-4" aria-hidden="true" />
              Khám phá khóa học
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to={dashboardTo ?? '/register/student'}>
              {dashboardTo ? 'Vào khu vực của tôi' : 'Đăng ký học viên'}
            </Link>
          </Button>
        </div>
      </div>
      <div className="min-w-0 rounded-[1.25rem] border border-border bg-background p-2 shadow-sm">
        <img
          src={image}
          srcSet={imageSet}
          sizes={heroImageSizes}
          alt="Không gian học tập trực tuyến"
          width={1120}
          height={747}
          fetchPriority="high"
          className="aspect-[16/10] w-full rounded-2xl object-cover"
        />
      </div>
    </section>
  );
}

export function HomeCategoriesHeading() {
  return (
    <h2
      id="course-categories"
      tabIndex={-1}
      className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
    >
      Danh mục khóa học
    </h2>
  );
}
