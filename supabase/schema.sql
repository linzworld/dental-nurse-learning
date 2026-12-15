-- 牙护小站 Supabase 云端同步表结构
-- 使用方法：在 Supabase 控制台 -> SQL Editor 中粘贴执行即可

create table if not exists public.user_learning_snapshots (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dataset jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_learning_snapshots enable row level security;

create policy "Users can view own learning snapshot"
  on public.user_learning_snapshots
  for select
  using (auth.uid() = user_id);

create policy "Users can insert own learning snapshot"
  on public.user_learning_snapshots
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update own learning snapshot"
  on public.user_learning_snapshots
  for update
  using (auth.uid() = user_id);

-- 图片存储桶（用于个人笔记、器械实拍、题目插图）
insert into storage.buckets (id, name, public)
values ('dental-media', 'dental-media', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload dental media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'dental-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users can delete own dental media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'dental-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Public read access for dental media"
  on storage.objects
  for select
  using (bucket_id = 'dental-media');
