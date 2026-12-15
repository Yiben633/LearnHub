import { useEffect, type ReactNode } from 'react';

interface PageIntroProps {
  title: string;
  description: ReactNode;
  children?: ReactNode;
}

export function PageIntro({ title, description, children }: PageIntroProps) {
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <section className="lms-panel max-w-2xl p-6 sm:p-9">
      <h1 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-prose leading-relaxed text-muted-foreground">
        {description}
      </p>
      {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
    </section>
  );
}
