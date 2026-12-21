-- Cohort pacing calendar and scheduled manager / 360 check-in windows.
-- Draft preview (PR for Dr Craig Muller). Additive only.
--
-- NOT APPLIED to any Supabase project. Review first; apply on a temporary
-- Supabase branch before production. The preview page /learn/preview/cohorts
-- does not read these tables; it shows labelled example data.
--
-- Builds on the live cohorts tables from 20261026120100_open_badges_and_cohorts.sql
-- (cohorts, cohort_members, cohort_sessions, cohort_threads) and the manager/peer
-- check-ins from 20261102140000_checkins_and_lms_export.sql.
-- Rollback: supabase/rollback/20261221100000_cohort_pacing_and_checkin_windows.down.sql

-- One row per week of a cohort's pacing plan.
create table if not exists public.cohort_pacing_weeks (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  week_number integer not null check (week_number between 1 and 52),
  face_id text check (face_id is null or face_id in ('choices', 'principles', 'mental', 'emotional', 'physical', 'spiritual')),
  focus text not null check (char_length(btrim(focus)) between 1 and 200),
  discussion_prompt text check (discussion_prompt is null or char_length(discussion_prompt) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cohort_id, week_number)
);

-- When each kind of check-in opens and closes for a cohort.
create table if not exists public.cohort_checkin_windows (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  kind text not null check (kind in ('self', 'manager', 'peer')),
  week_number integer not null check (week_number between 1 and 52),
  opens_on date not null,
  closes_on date not null,
  created_at timestamptz not null default now(),
  constraint cohort_checkin_windows_dates check (closes_on >= opens_on),
  unique (cohort_id, kind, week_number)
);

create index if not exists cohort_pacing_weeks_cohort_idx on public.cohort_pacing_weeks (cohort_id, week_number);
create index if not exists cohort_checkin_windows_cohort_idx on public.cohort_checkin_windows (cohort_id, opens_on);

alter table public.cohort_pacing_weeks enable row level security;
alter table public.cohort_checkin_windows enable row level security;

-- Members, facilitators and organisation admins of the cohort can read its plan.
-- Only organisation staff can change it. private.can_see_cohort / private.can_staff_org
-- come from 20261026120100_open_badges_and_cohorts.sql.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'cohort_pacing_weeks' and policyname = 'cohort_pacing_weeks_read') then
    create policy cohort_pacing_weeks_read on public.cohort_pacing_weeks
      for select to authenticated using (private.can_see_cohort(cohort_id));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'cohort_checkin_windows' and policyname = 'cohort_checkin_windows_read') then
    create policy cohort_checkin_windows_read on public.cohort_checkin_windows
      for select to authenticated using (private.can_see_cohort(cohort_id));
  end if;
end $$;

revoke all on public.cohort_pacing_weeks, public.cohort_checkin_windows from public, anon;
grant select on public.cohort_pacing_weeks, public.cohort_checkin_windows to authenticated;
grant all on public.cohort_pacing_weeks, public.cohort_checkin_windows to service_role;

comment on table public.cohort_pacing_weeks is 'Weekly pacing plan for a Super-Cube® live cohort (focus face and discussion prompt).';
comment on table public.cohort_checkin_windows is 'Scheduled self, manager and peer (360) check-in windows for a Super-Cube® live cohort.';
