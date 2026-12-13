-- Step 18: Curriculum Learning Paths (Grades 1-12 + University) & Challenges
create table if not exists public.lesson_learning_units (
  id text primary key,
  grade_code text not null,         -- '1'..'12' | 'uni'
  chapter_id text not null,
  lesson_id text not null,
  unit_order int not null default 1,
  problem_type_title text not null,
  theory_markdown text not null default '',
  worked_example_markdown text not null default '',
  video_url text,
  practice_question jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.curriculum_challenges (
  id text primary key,
  grade_code text not null,
  scope_type text not null,         -- 'lesson' | 'chapter' | 'week' | 'month' | 'ghk1' | 'chk1' | 'ghk2' | 'chk2' | 'cn'
  scope_ref_id text not null,       -- lesson_id, chapter_id, or period code
  title text not null,
  duration_minutes int not null default 15,
  questions_json jsonb not null default '[]'::jsonb,
  exam_room_code text,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_learning_units_lesson
  on public.lesson_learning_units(grade_code, chapter_id, lesson_id, unit_order);

create index if not exists idx_challenges_scope
  on public.curriculum_challenges(grade_code, scope_type, scope_ref_id);

alter table public.lesson_learning_units enable row level security;
alter table public.curriculum_challenges enable row level security;

drop policy if exists "learning_units_read_all" on public.lesson_learning_units;
create policy "learning_units_read_all" on public.lesson_learning_units
  for select using (true);

drop policy if exists "learning_units_write_auth" on public.lesson_learning_units;
create policy "learning_units_write_auth" on public.lesson_learning_units
  for all to authenticated using (true) with check (true);

drop policy if exists "challenges_read_all" on public.curriculum_challenges;
create policy "challenges_read_all" on public.curriculum_challenges
  for select using (true);

drop policy if exists "challenges_write_auth" on public.curriculum_challenges;
create policy "challenges_write_auth" on public.curriculum_challenges
  for all to authenticated using (true) with check (true);
