-- Run once in Supabase SQL Editor for RS STUDY homepage promotions.
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text,
  image_url text not null,
  storage_path text,
  target_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.promotions enable row level security;

drop policy if exists "Public can read active promotions" on public.promotions;
create policy "Public can read active promotions"
on public.promotions for select to anon, authenticated
using (is_active = true);

drop policy if exists "Admins can manage promotions" on public.promotions;
create policy "Admins can manage promotions"
on public.promotions for all to authenticated
using (exists (
  select 1 from public.admin_profiles ap where ap.user_id = auth.uid()
))
with check (exists (
  select 1 from public.admin_profiles ap where ap.user_id = auth.uid()
));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('promotion-images', 'promotion-images', true, 10485760,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;

drop policy if exists "Public can view promotion images" on storage.objects;
create policy "Public can view promotion images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'promotion-images');

drop policy if exists "Admins can upload promotion images" on storage.objects;
create policy "Admins can upload promotion images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'promotion-images' and
  exists (select 1 from public.admin_profiles ap where ap.user_id = auth.uid())
);

drop policy if exists "Admins can delete promotion images" on storage.objects;
create policy "Admins can delete promotion images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'promotion-images' and
  exists (select 1 from public.admin_profiles ap where ap.user_id = auth.uid())
);
