-- Step 17: Multi-Tree Math Knowledge Taxonomy (Grades 1-12) & Problem Types
create table if not exists public.knowledge_trees (
  id text primary key,
  slug text not null unique,
  title_vi text not null,
  title_en text not null,
  tree_kind text not null default 'curriculum', -- curriculum | topic | exam_prep
  grade_min int not null default 1,
  grade_max int not null default 12,
  updated_at timestamptz not null default now()
);

create table if not exists public.knowledge_nodes (
  id text primary key,
  tree_id text not null references public.knowledge_trees(id) on delete cascade,
  parent_id text references public.knowledge_nodes(id) on delete cascade,
  level_type text not null, -- grade | chapter | lesson | problem_type | difficulty
  math_branch text not null default 'calculus', -- arithmetic | algebra | geometry | calculus | combinatorics
  grade_level int not null default 12,
  code text not null,
  title_vi text not null,
  title_en text not null,
  page_ref text,
  difficulty_levels jsonb not null default '["NB","TH","VD","VDC"]'::jsonb,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_knowledge_nodes_tree_parent
  on public.knowledge_nodes(tree_id, parent_id, sort_order);

alter table public.knowledge_trees enable row level security;
alter table public.knowledge_nodes enable row level security;

drop policy if exists "knowledge_trees_read_all" on public.knowledge_trees;
create policy "knowledge_trees_read_all" on public.knowledge_trees
  for select using (true);

drop policy if exists "knowledge_trees_write_auth" on public.knowledge_trees;
create policy "knowledge_trees_write_auth" on public.knowledge_trees
  for all to authenticated using (true) with check (true);

drop policy if exists "knowledge_nodes_read_all" on public.knowledge_nodes;
create policy "knowledge_nodes_read_all" on public.knowledge_nodes
  for select using (true);

drop policy if exists "knowledge_nodes_write_auth" on public.knowledge_nodes;
create policy "knowledge_nodes_write_auth" on public.knowledge_nodes
  for all to authenticated using (true) with check (true);
