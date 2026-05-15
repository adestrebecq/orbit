-- =====================================================
-- ORBIT — Supabase Schema
-- Rise Family Office Onboarding Platform
-- =====================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── Profiles ─────────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text not null unique,
  role text not null,
  user_role text not null check (user_role in ('newcomer','manager','buddy','hr','it','admin')),
  department text,
  start_date date,
  trial_end_date date,
  manager_id uuid references public.profiles(id),
  buddy_id uuid references public.profiles(id),
  office text check (office in ('lisbon','luxembourg','geneva')),
  avatar_url text,
  rise_score integer default 0 check (rise_score between 0 and 100),
  orbit_points integer default 0,
  current_room_id integer default 1,
  disc_profile text,
  rise_iq_level text check (rise_iq_level in ('Starter','Confirmed','Expert','Native')),
  teamtailor_candidate_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Tasks ────────────────────────────────────────────────────────────────────
create table public.tasks (
  id uuid primary key default uuid_generate_v4(),
  newcomer_id uuid not null references public.profiles(id) on delete cascade,
  phase_id integer not null check (phase_id between 1 and 20),
  room_id integer not null check (room_id between 1 and 10),
  title text not null,
  description text,
  owner text not null check (owner in ('newcomer','manager','hr','it','buddy','finance','system')),
  system text,
  status text not null default 'todo' check (status in ('todo','in_progress','done','blocked')),
  target_date date,
  completed_at timestamptz,
  points integer default 0,
  required boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Badges ───────────────────────────────────────────────────────────────────
create table public.earned_badges (
  id uuid primary key default uuid_generate_v4(),
  newcomer_id uuid not null references public.profiles(id) on delete cascade,
  badge_id text not null,
  name text not null,
  description text,
  icon text,
  unlocked_at timestamptz default now(),
  unique(newcomer_id, badge_id)
);

-- ─── Team members ─────────────────────────────────────────────────────────────
create table public.team_members (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references public.profiles(id),
  first_name text not null,
  last_name text not null,
  role text not null,
  department text not null,
  office text not null check (office in ('lisbon','luxembourg','geneva')),
  avatar_url text,
  disc_profile text,
  expertise text[] default '{}',
  hobbies text[] default '{}',
  bio text,
  video_url text,
  linkedin_url text,
  email text not null,
  created_at timestamptz default now()
);

-- ─── Video watches ────────────────────────────────────────────────────────────
create table public.video_watches (
  id uuid primary key default uuid_generate_v4(),
  newcomer_id uuid not null references public.profiles(id) on delete cascade,
  team_member_id uuid not null references public.team_members(id) on delete cascade,
  watched_at timestamptz default now(),
  unique(newcomer_id, team_member_id)
);

-- ─── Buddy points ─────────────────────────────────────────────────────────────
create table public.buddy_points (
  id uuid primary key default uuid_generate_v4(),
  newcomer_id uuid not null references public.profiles(id) on delete cascade,
  buddy_id uuid not null references public.profiles(id),
  day_number integer not null check (day_number in (5, 10, 30)),
  scheduled_date date not null,
  completed_at timestamptz,
  answers jsonb,
  created_at timestamptz default now()
);

-- ─── PC Tracker ───────────────────────────────────────────────────────────────
create table public.pc_tracker (
  id uuid primary key default uuid_generate_v4(),
  newcomer_id uuid not null references public.profiles(id) on delete cascade unique,
  status text not null default 'ordered' check (status in ('ordered','preparing','shipped','delivered')),
  model text,
  eta date,
  delivered_at date,
  updated_at timestamptz default now()
);

-- ─── Lexique ──────────────────────────────────────────────────────────────────
create table public.lexique (
  id uuid primary key default uuid_generate_v4(),
  term text not null,
  definition text not null,
  category text not null check (category in ('Finance','Juridique','RH','Tech','Rise','H4','Entités')),
  created_by uuid references public.profiles(id),
  validated_by uuid references public.profiles(id),
  is_published boolean default false,
  created_at timestamptz default now()
);

-- ─── Innovation submissions ───────────────────────────────────────────────────
create table public.innovations (
  id uuid primary key default uuid_generate_v4(),
  submitted_by uuid not null references public.profiles(id),
  original_text text not null,
  structured_text text,
  status text default 'pending' check (status in ('pending','validated','in_progress','rejected')),
  rejection_reason text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Notifications ────────────────────────────────────────────────────────────
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('badge','points','task','message','alert')),
  title text not null,
  body text,
  read boolean default false,
  link text,
  created_at timestamptz default now()
);

-- ─── Newcomer presentation ────────────────────────────────────────────────────
create table public.newcomer_presentations (
  id uuid primary key default uuid_generate_v4(),
  newcomer_id uuid not null references public.profiles(id) on delete cascade unique,
  story text,
  motivation text,
  hobbies text[] default '{}',
  fun_fact text,
  video_url text,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── PE Questionnaire ────────────────────────────────────────────────────────
create table public.pe_questionnaires (
  id uuid primary key default uuid_generate_v4(),
  newcomer_id uuid not null references public.profiles(id) on delete cascade,
  manager_id uuid not null references public.profiles(id),
  role_mastery integer check (role_mastery between 1 and 5),
  role_mastery_comment text,
  technical_skills integer check (technical_skills between 1 and 5),
  technical_skills_comment text,
  team_integration integer check (team_integration between 1 and 5),
  team_integration_comment text,
  culture_fit integer check (culture_fit between 1 and 5),
  culture_fit_comment text,
  reliability integer check (reliability between 1 and 5),
  reliability_comment text,
  improvements text,
  strengths text,
  recommendation text check (recommendation in ('yes','no','renewal')),
  final_comment text,
  submitted_at timestamptz,
  created_at timestamptz default now()
);

-- ─── Updated_at triggers ─────────────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated before update on profiles
  for each row execute function update_updated_at();
create trigger trg_tasks_updated before update on tasks
  for each row execute function update_updated_at();

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.earned_badges enable row level security;
alter table public.team_members enable row level security;
alter table public.lexique enable row level security;
alter table public.notifications enable row level security;

-- Profiles: users can read their own, admins/HR can read all
create policy "profiles: own read" on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: admin read" on public.profiles for select
  using (exists(
    select 1 from public.profiles p where p.id = auth.uid() and p.user_role in ('admin','hr')
  ));

-- Tasks: newcomers see their own, managers see their reports
create policy "tasks: newcomer read" on public.tasks for select
  using (newcomer_id = auth.uid());

create policy "tasks: newcomer update own" on public.tasks for update
  using (newcomer_id = auth.uid() and owner = 'newcomer');

-- Notifications: users see their own
create policy "notifications: own" on public.notifications for all
  using (user_id = auth.uid());

-- Team members: everyone authenticated can read
create policy "team_members: authenticated read" on public.team_members for select
  using (auth.role() = 'authenticated');

-- Lexique: everyone can read published entries
create policy "lexique: read published" on public.lexique for select
  using (is_published = true);
