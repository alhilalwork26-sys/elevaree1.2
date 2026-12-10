-- =========================================================
-- Elevaree CRM (Supabase) — tabel pelamar tutor
-- Jalankan sekali di Supabase: SQL Editor -> New query -> tempel -> Run.
-- Aman dijalankan ulang (IF NOT EXISTS / CREATE OR REPLACE).
-- Website memakai kunci publik (anon), jadi anon HANYA boleh memanggil fungsi
-- submit_tutor_application; tabel tidak bisa dibaca atau diubah langsung dari website.
-- =========================================================

create table if not exists public.tutor_applications (
  id              uuid primary key default gen_random_uuid(),
  application_id  text unique not null,             -- kode di website, mis. TR9ID5JXCO
  created_at      timestamptz not null default now(),
  status          text not null default 'Baru',      -- Baru / Direview / Demo mengajar / Diterima / Ditolak
  full_name       text not null,
  whatsapp        text not null,
  email           text not null,
  city            text not null,
  education       text,
  major           text,
  experience      text,
  certificate     text,
  programs        text[] not null default '{}',
  available_times text[] not null default '{}',
  motivation      text,
  link            text,
  cv_path         text,                              -- lokasi CV (PDF) di Storage bucket 'tutor-cv'
  heard_from      text,
  lang            text,
  consent         boolean not null default true,
  utm_source      text,
  utm_medium      text,
  utm_campaign    text,
  notes           text                               -- catatan internal tim
);

create index if not exists tutor_applications_created_idx on public.tutor_applications (created_at desc);
create index if not exists tutor_applications_status_idx  on public.tutor_applications (status);

-- Kunci tabel: tidak ada policy untuk anon/authenticated = tidak bisa akses langsung dari website.
-- (Tim membaca lewat dashboard Supabase / service role / policy staf yang kamu tambahkan sendiri.)
alter table public.tutor_applications enable row level security;
alter table public.tutor_applications add column if not exists cv_path text;

-- ---------- Penyimpanan CV (PDF) ----------
-- Bucket PRIVAT: hanya PDF, maks 5 MB. Website (anon) boleh MENGUNGGAH saja; tidak boleh membaca/menimpa/menghapus.
-- Tim membuka CV lewat dashboard Supabase (Storage -> tutor-cv) atau service role / signed URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tutor-cv', 'tutor-cv', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = false, file_size_limit = 5242880, allowed_mime_types = array['application/pdf'];

drop policy if exists "tutor_cv_upload_only" on storage.objects;
create policy "tutor_cv_upload_only" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'tutor-cv' and name ~ '^TR[A-Z0-9]{4,16}\.pdf$');

-- fungsi versi lama (tanpa CV) dihapus agar tidak ada dua versi
drop function if exists public.submit_tutor_application(text,text,text,text,text,text,text,text,text,text[],text[],text,text,text,text,boolean,text,text,text);

create or replace function public.submit_tutor_application(
  p_application_id text,
  p_full_name      text,
  p_whatsapp       text,
  p_email          text,
  p_city           text,
  p_education      text default null,
  p_major          text default null,
  p_experience     text default null,
  p_certificate    text default null,
  p_programs       text[] default '{}',
  p_times          text[] default '{}',
  p_motivation     text default null,
  p_link           text default null,
  p_heard_from     text default null,
  p_lang           text default null,
  p_consent        boolean default false,
  p_cv_path        text default null,
  p_utm_source     text default null,
  p_utm_medium     text default null,
  p_utm_campaign   text default null
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not coalesce(p_consent, false) then return false; end if;
  if p_application_id !~ '^TR[A-Z0-9]{4,16}$' then return false; end if;
  if length(coalesce(p_full_name, '')) < 3 or length(p_full_name) > 120 then return false; end if;
  if p_whatsapp !~ '^62[0-9]{8,13}$' then return false; end if;
  if p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' or length(p_email) > 200 then return false; end if;
  if length(coalesce(p_city, '')) < 2 or length(p_city) > 120 then return false; end if;
  if p_cv_path is null or p_cv_path <> p_application_id || '.pdf' then return false; end if;

  insert into public.tutor_applications (
    application_id, full_name, whatsapp, email, city, education, major, experience, certificate,
    programs, available_times, motivation, link, cv_path, heard_from, lang, consent, utm_source, utm_medium, utm_campaign
  ) values (
    p_application_id, trim(p_full_name), p_whatsapp, lower(trim(p_email)), trim(p_city),
    left(p_education, 40), left(p_major, 200), left(p_experience, 40), left(p_certificate, 200),
    coalesce(p_programs, '{}')[1:6], coalesce(p_times, '{}')[1:6],
    left(p_motivation, 1000), left(p_link, 500), p_cv_path, left(p_heard_from, 40), left(p_lang, 5), true,
    left(p_utm_source, 100), left(p_utm_medium, 100), left(p_utm_campaign, 100)
  )
  on conflict (application_id) do nothing;
  return true;
end;
$$;

revoke all on function public.submit_tutor_application(text,text,text,text,text,text,text,text,text,text[],text[],text,text,text,text,boolean,text,text,text,text) from public;
grant execute on function public.submit_tutor_application(text,text,text,text,text,text,text,text,text,text[],text[],text,text,text,text,boolean,text,text,text,text) to anon, authenticated;
