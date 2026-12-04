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
    <section className="grid overflow-hidden rounded-[1.75rem] border border-indigo-900 bg-linear-to-br from-[#211c44] to-[#34266b] text-white shadow-lg shadow-indigo-950/15 md:grid-cols-2">
      <div className="self-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
        <h1 className="text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.055em]">
          Học cùng <span className="block text-indigo-200">LearnHub</span>
        </h1>
        <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-indigo-100 sm:text-lg">
          {homeDescription}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button
            asChild
            className="rounded-full bg-white px-5 text-indigo-950 hover:bg-indigo-100 focus-visible:outline-white"
          >
            <Link to="/courses">Xem khóa học</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-indigo-300/55 bg-transparent px-5 text-white hover:bg-white/10 focus-visible:outline-white"
          >
            <a href="#course-categories">Duyệt theo danh mục</a>
          </Button>
        </div>
      </div>
      <div className="min-w-0 px-3 pb-3 sm:px-4 sm:pb-4 md:py-4 md:pl-0">
        <img
          src={image}
          srcSet={imageSet}
          sizes={heroImageSizes}
          alt=""
          width={1120}
          height={747}
          fetchPriority="high"
          className="aspect-[16/10] h-full w-full rounded-2xl object-cover md:aspect-auto"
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
      className="text-2xl font-bold tracking-tight sm:text-3xl"
    >
      Khám phá theo danh mục
    </h2>
  );
}
