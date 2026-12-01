import { BookOpen } from 'lucide-react';
import { Link } from 'react-router';

export function SiteBrand() {
  return (
    <Link
      className="focus-ring inline-flex min-h-11 w-fit items-center gap-2.5 rounded-md text-lg font-bold tracking-tight text-foreground"
      to="/"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
        <BookOpen className="size-5" aria-hidden="true" />
      </span>
      LearnHub
    </Link>
  );
}
