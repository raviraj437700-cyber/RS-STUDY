create table if not exists public.admin_profiles(user_id uuid primary key references auth.users(id) on delete cascade,created_at timestamptz not null default now());
create table if not exists public.study_materials(id uuid primary key default gen_random_uuid(),class_level text not null check(class_level in ('10','11','12')),stream text check(stream in ('Science','Arts','Commerce') or stream is null),subject text not null,chapter text not null,file_url text not null,storage_path text not null,is_published boolean not null default true,created_at timestamptz not null default now(),unique(class_level,stream,subject,chapter));
create table if not exists public.analytics_events(id bigint generated always as identity primary key,visitor_id text not null,event_type text not null,class_level text,stream text,subject text,chapter text,created_at timestamptz not null default now());
create index if not exists analytics_created_idx on public.analytics_events(created_at desc);
alter table public.admin_profiles enable row level security;
alter table public.study_materials enable row level security;
alter table public.analytics_events enable row level security;
create policy "Admin profile self read" on public.admin_profiles for select to authenticated using(user_id=auth.uid());
create policy "Published material public read" on public.study_materials for select to anon,authenticated using(is_published=true);
create policy "Admins manage materials" on public.study_materials for all to authenticated using(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid())) with check(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));
create policy "Public analytics insert" on public.analytics_events for insert to anon,authenticated with check(true);
create policy "Admins read analytics" on public.analytics_events for select to authenticated using(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('study-pdfs','study-pdfs',true,52428800,array['application/pdf']) on conflict(id) do nothing;
create policy "Public read study pdfs" on storage.objects for select to anon,authenticated using(bucket_id='study-pdfs');
create policy "Admin upload study pdfs" on storage.objects for insert to authenticated with check(bucket_id='study-pdfs' and exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));
create policy "Admin delete study pdfs" on storage.objects for delete to authenticated using(bucket_id='study-pdfs' and exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));


-- Folder-based multi-section study material manager
create table if not exists public.study_sections (
 id uuid primary key default gen_random_uuid(),
 scope_type text not null check(scope_type in ('chapter','subject','exam')),
 class_level text not null check(class_level in ('10','11','12')),
 stream text,
 subject text not null,
 chapter text,
 title text not null,
 description text,
 sort_order integer not null default 0,
 is_published boolean not null default true,
 created_at timestamptz not null default now(),
 check ((scope_type='chapter' and chapter is not null) or (scope_type in ('subject','exam') and chapter is null))
);
create table if not exists public.study_documents (
 id uuid primary key default gen_random_uuid(),
 section_id uuid not null references public.study_sections(id) on delete cascade,
 title text not null,
 file_url text not null,
 storage_path text not null,
 sort_order integer not null default 0,
 is_published boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.subject_display_settings (
 id uuid primary key default gen_random_uuid(),
 class_level text not null check(class_level in ('10','11','12')),
 stream text,
 subject text not null,
 mode text not null default 'chapters' check(mode in ('chapters','complete')),
 updated_at timestamptz not null default now(),
 unique nulls not distinct(class_level,stream,subject)
);
alter table public.study_sections enable row level security;
alter table public.study_documents enable row level security;
alter table public.subject_display_settings enable row level security;
create policy "Public read published study sections" on public.study_sections for select to anon,authenticated using(is_published=true);
create policy "Admins manage study sections" on public.study_sections for all to authenticated using(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid())) with check(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));
create policy "Public read published study documents" on public.study_documents for select to anon,authenticated using(is_published=true);
create policy "Admins manage study documents" on public.study_documents for all to authenticated using(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid())) with check(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));
create policy "Public read subject display settings" on public.subject_display_settings for select to anon,authenticated using(true);
create policy "Admins manage subject display settings" on public.subject_display_settings for all to authenticated using(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid())) with check(exists(select 1 from public.admin_profiles a where a.user_id=auth.uid()));
