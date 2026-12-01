import { Link } from 'react-router';

import { Button } from '../../../components/ui/button.tsx';
import { heroImageSizes } from '../hero-image-sizes.ts';

export const homeDescription =
  'Khám phá khóa học miễn phí theo chủ đề và học theo tốc độ của bạn.';

export function HomeHero({
  image,
  imageSet,
}: {
  image: string;
  imageSet: string;
}) {
  return (
    <section className="grid overflow-hidden rounded-3xl border border-border bg-accent/50 md:grid-cols-2">
      <div className="self-center p-6 sm:p-10 lg:p-14">
        <h1 className="max-w-[14ch] text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          Học cùng <span className="text-primary">LearnHub</span>
        </h1>
        <p className="mt-4 max-w-[38ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          {homeDescription}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/courses">Xem khóa học</Link>
          </Button>
          <Button asChild variant="outline">
            <a href="#course-categories">Duyệt theo danh mục</a>
          </Button>
        </div>
      </div>
      <img
        src={image}
        srcSet={imageSet}
        sizes={heroImageSizes}
        alt=""
        width={1120}
        height={747}
        fetchPriority="high"
        className="aspect-[16/10] h-full w-full object-cover md:aspect-auto"
      />
    </section>
  );
}

export function HomeCategoriesHeading() {
  return (
    <h2
      id="course-categories"
      tabIndex={-1}
      className="text-2xl font-bold tracking-tight sm:text-3xl"
    >
      Khám phá theo danh mục
    </h2>
  );
}
