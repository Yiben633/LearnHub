import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';
import type { Profile } from '@/features/auth/services/profile-service';
import { toAppError } from '@/services/app-error';

import {
  personalProfileKey,
  type PrivateProfile,
} from './private-profile-service';
import { ProfileEditForm } from './profile-edit-form';
import { profileGroups } from './profile-fields';
import { ProfileHeader } from './profile-header';
import {
  detailKeys,
  type EditableRole,
  type ProfileValues,
} from './profile-schema';
import { AccountSecurity } from './profile-security';

const labels = {
  student: 'Học viên',
  instructor: 'Giảng viên',
  admin: 'Quản trị viên',
};

const studentStats = [
  ['enrolled', 'Khóa học đã ghi danh'],
  ['completedLessons', 'Bài đã hoàn thành'],
  ['quizAttempts', 'Lượt làm quiz'],
] as const;
const instructorStats = [
  ['courses', 'Khóa học sở hữu'],
  ['learners', 'Học viên đã ghi danh'],
  ['published', 'Đã xuất bản'],
  ['pending', 'Chờ duyệt'],
  ['draft', 'Bản nháp'],
  ['rejected', 'Bị từ chối'],
  ['archived', 'Đã lưu trữ'],
] as const;

function ProfileSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="portal-panel grid min-w-0 gap-4 p-4 sm:p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function ProfileOverview({
  record,
  role,
}: {
  record: PrivateProfile;
  role: EditableRole;
}) {
  return (
    <>
      <ProfileSection
        title={role === 'student' ? 'Tiến độ học tập' : 'Tổng quan giảng dạy'}
      >
        <dl className="grid gap-4 grid-cols-2 lg:grid-cols-3">
          {(role === 'student' ? studentStats : instructorStats).map(
            ([key, label]) => (
              <div key={key} className="rounded-lg bg-muted p-3">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-xl font-bold tabular-nums">
                  {record.stats[key] ?? '—'}
                </dd>
              </div>
            ),
          )}
        </dl>
      </ProfileSection>
      {profileGroups[role].map((group) => (
        <ProfileSection key={group.title} title={group.title}>
          <dl className="grid gap-4 sm:grid-cols-2">
            {group.fields.map(({ name, label }) => (
              <div key={name} className="min-w-0 border-b border-border pb-2">
                <dt className="text-sm font-medium">{label}</dt>
                <dd className="mt-1 whitespace-pre-wrap wrap-anywhere text-muted-foreground">
                  {record.details[name] ?? 'Chưa bổ sung'}
                </dd>
              </div>
            ))}
          </dl>
        </ProfileSection>
      ))}
    </>
  );
}

function readValues(profile: Profile, record: PrivateProfile): ProfileValues {
  const values: ProfileValues = { displayName: profile.displayName };
  for (const name of detailKeys)
    values[name] = String(record.details[name] ?? '');
  return values;
}

function RoleProfile({ profile, email }: { profile: Profile; email: string }) {
  const { readPrivateProfile } = useAuth();
  const [draft, setDraft] = useState<ProfileValues>();
  const editButton = useRef<HTMLButtonElement>(null);
  const focusEditButton = useRef(false);
  const role = profile.role;
  const details = useQuery({
    queryKey: personalProfileKey(profile.id, role),
    queryFn: ({ signal }) => readPrivateProfile(signal),
    retry: false,
  });

  useEffect(() => {
    if (!draft && focusEditButton.current) {
      editButton.current?.focus();
      focusEditButton.current = false;
    }
  }, [draft]);

  return (
    <div className="grid gap-5">
      <header className="portal-intro flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Hồ sơ cá nhân</h1>
          {role !== 'admin' && (
            <p className="text-sm text-muted-foreground">{labels[role]}</p>
          )}
        </div>
        {role !== 'admin' && details.data && !draft && (
          <Button
            ref={editButton}
            onClick={() => {
              if (details.data) setDraft(readValues(profile, details.data));
            }}
          >
            Sửa hồ sơ
          </Button>
        )}
      </header>
      <ProfileHeader
        record={details.data}
        name={role === 'admin' ? undefined : profile.displayName}
        fallbackName={role === 'admin' ? email.charAt(0) : profile.displayName}
        avatarPath={profile.avatarPath}
      />
      {details.isPending && (
        <p role="status" className="text-muted-foreground">
          Đang tải hồ sơ…
        </p>
      )}
      {details.isError && (
        <div className="portal-panel flex flex-wrap items-center gap-3 p-4">
          <p role="alert" className="text-danger">
            {toAppError(details.error).message}
          </p>
          <Button variant="outline" onClick={() => void details.refetch()}>
            Tải lại hồ sơ
          </Button>
        </div>
      )}
      <div
        className={
          role === 'admin'
            ? 'grid gap-5'
            : 'grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'
        }
      >
        {role !== 'admin' && (
          <div className="grid min-w-0 gap-5">
            {draft ? (
              <ProfileEditForm
                role={role}
                values={draft}
                onClose={() => {
                  focusEditButton.current = true;
                  setDraft(undefined);
                }}
              />
            ) : (
              details.data && (
                <ProfileOverview record={details.data} role={role} />
              )
            )}
          </div>
        )}
        <AccountSecurity email={email} />
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { state } = useAuth();
  if (state.status !== 'authenticated') return null;
  return (
    <RoleProfile
      key={`${state.user.id}:${state.profile.role}`}
      profile={state.profile}
      email={state.user.email ?? ''}
    />
  );
}
