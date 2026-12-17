begin;

create table public.event_theme_settings (
  id integer primary key default 1 check (id = 1),
  active_theme text not null default 'default' check (active_theme in ('default', 'tet', 'teachers_day', 'halloween', 'christmas')),
  effects_enabled boolean not null default true,
  cursor_enabled boolean not null default true,
  version bigint not null default 1 check (version > 0),
  updated_at timestamptz not null default now()
);
insert into public.event_theme_settings (id) values (1) on conflict (id) do nothing;
alter table public.event_theme_settings enable row level security;
revoke all on public.event_theme_settings from public, anon, authenticated, service_role;
grant select on public.event_theme_settings to authenticated;
create policy event_theme_authenticated_read on public.event_theme_settings
  for select to authenticated using (
    exists (select 1 from public.profiles p
      where p.id = auth.uid() and p.account_status = 'active')
  );

create table private.event_theme_audit (
  id bigint generated always as identity primary key,
  theme text not null,
  version bigint not null,
  changed_at timestamptz not null,
  changed_by uuid not null references auth.users(id)
);
alter table private.event_theme_audit enable row level security;
revoke all on private.event_theme_audit from public, anon, authenticated, service_role;

create function public.set_event_theme(p_theme text, p_expected_version bigint)
returns public.event_theme_settings language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := private.require_role('admin', true);
  result public.event_theme_settings;
begin
  if p_theme is null or p_theme not in ('default', 'tet', 'teachers_day', 'halloween', 'christmas') then
    raise sqlstate 'PT400' using message = 'Invalid event theme';
  end if;
  if p_expected_version is null or p_expected_version < 1 then
    raise sqlstate 'PT400' using message = 'Invalid version';
  end if;
  update public.event_theme_settings s set
    active_theme = p_theme,
    version = s.version + 1,
    updated_at = pg_catalog.now()
  where s.id = 1 and s.version = p_expected_version
  returning * into result;
  if not found then raise sqlstate 'PT409' using message = 'Event theme changed'; end if;
  insert into private.event_theme_audit (theme, version, changed_at, changed_by)
  values (result.active_theme, result.version, result.updated_at, actor);
  return result;
end;
$$;
revoke all on function public.set_event_theme(text, bigint) from public, anon, authenticated, service_role;
grant execute on function public.set_event_theme(text, bigint) to authenticated;

do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'event_theme_settings'
  ) then
    alter publication supabase_realtime add table public.event_theme_settings;
  end if;
end $$;

commit;
