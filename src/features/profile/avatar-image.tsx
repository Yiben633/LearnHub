import { useQuery } from '@tanstack/react-query';
import { UserRound } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/utils';

export function ProfileMediaImage({
  path,
  alt,
  fallback,
}: {
  path?: string | null;
  alt: string;
  fallback?: ReactNode;
}) {
  const { state, signProfileMedia } = useAuth();
  const account = state.status === 'authenticated' ? state.user.id : undefined;
  const [failed, setFailed] = useState<{ url: string; updatedAt: number }>();
  const retried = useRef<string | undefined>(undefined);
  const media = useQuery({
    queryKey: ['account', account, 'profile-media', path],
    enabled: Boolean(account && path),
    staleTime: 180_000,
    refetchInterval: 240_000,
    refetchOnReconnect: 'always',
    refetchOnWindowFocus: 'always',
    retry: false,
    queryFn: () => signProfileMedia(path ?? ''),
  });
  const { data: url, dataUpdatedAt } = media;
  if (!url || (failed?.url === url && failed.updatedAt === dataUpdatedAt))
    return fallback;
  return (
    <img
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      className="size-full object-cover"
      onLoad={() => {
        retried.current = undefined;
      }}
      onError={() => {
        setFailed({ url, updatedAt: dataUpdatedAt });
        if (retried.current !== path) {
          retried.current = path ?? undefined;
          void media.refetch({ cancelRefetch: false });
        }
      }}
    />
  );
}

export function AvatarImage({
  path,
  name,
  decorative = false,
  className,
}: {
  path?: string | null;
  name?: string;
  decorative?: boolean;
  className?: string;
}) {
  const initials = name
    ?.trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => [...part][0])
    .join('')
    .toLocaleUpperCase('vi');
  return (
    <span
      aria-hidden={decorative || undefined}
      className={cn(
        'grid shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-accent font-bold text-primary',
        className,
      )}
    >
      <ProfileMediaImage
        path={path}
        alt={decorative ? '' : 'Ảnh đại diện'}
        fallback={
          <span
            className="grid size-full place-items-center"
            role={decorative ? undefined : 'img'}
            aria-label={decorative ? undefined : 'Ảnh đại diện mặc định'}
          >
            {initials || <UserRound aria-hidden="true" className="size-1/2" />}
          </span>
        }
      />
    </span>
  );
}
