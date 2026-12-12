-- TeoEnglish Supabase Schema (Personal App - No Auth Required)
-- Run this once in Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. Folders table
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  icon text not null default 'folder',
  color text not null default '#4F46E5',
  created_at timestamptz not null default now()
);

-- 2. Words table (with mandatory term, meaning, ipa, example, image_url + SM-2 SRS fields)
create table if not exists public.words (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid not null references public.folders(id) on delete cascade,
  term text not null check (char_length(trim(term)) > 0),
  meaning text not null check (char_length(trim(meaning)) > 0),
  ipa text not null check (char_length(trim(ipa)) > 0),
  example text not null check (char_length(trim(example)) > 0),
  image_url text not null check (char_length(trim(image_url)) > 0),
  audio_url text,
  note text,
  ease_factor double precision not null default 2.5,
  interval_days integer not null default 0,
  repetitions integer not null default 0,
  next_review_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  status text not null default 'new' check (status in ('new', 'learning', 'mastered')),
  created_at timestamptz not null default now()
);

create index if not exists idx_words_folder_id on public.words(folder_id);
create index if not exists idx_words_next_review_at on public.words(next_review_at);

-- 3. Review logs table (for Streak & weekly/monthly charts)
create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  word_id uuid not null references public.words(id) on delete cascade,
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  reviewed_at timestamptz not null default now()
);

create index if not exists idx_review_logs_reviewed_at on public.review_logs(reviewed_at);

-- Disable RLS for single-user personal app (no login/auth)
alter table public.folders disable row level security;
alter table public.words disable row level security;
alter table public.review_logs disable row level security;

-- 4. Storage bucket for compressed word images
insert into storage.buckets (id, name, public)
values ('word-images', 'word-images', true)
on conflict (id) do nothing;

-- Allow anon upload/read/delete on word-images bucket for personal app
drop policy if exists "Public read word-images" on storage.objects;
create policy "Public read word-images"
  on storage.objects for select
  using (bucket_id = 'word-images');

drop policy if exists "Anon insert word-images" on storage.objects;
create policy "Anon insert word-images"
  on storage.objects for insert
  with check (bucket_id = 'word-images');

drop policy if exists "Anon delete word-images" on storage.objects;
create policy "Anon delete word-images"
  on storage.objects for delete
  using (bucket_id = 'word-images');
