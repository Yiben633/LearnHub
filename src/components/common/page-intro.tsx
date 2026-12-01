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
    <section className="max-w-2xl rounded-2xl border border-border bg-background p-6 sm:p-10">
      <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="mt-4 max-w-prose leading-relaxed text-muted-foreground">
        {description}
      </p>
      {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
    </section>
  );
}
