-- Migration 011: the IGCSE worksheet pack in the Lab.
--
-- The ten worksheets live in a PRIVATE storage bucket called lab-worksheets, in a folder called igcse.
-- Only signed-in people with full Lab access (Exam Pass, school licence or staff) can open them:
-- the Lab asks Supabase for a link that works for 10 minutes. The two free sheets are also on the
-- public website, so they don't need the bucket.
--
-- Run once in Supabase → SQL Editor. Safe to run again. Then upload the files (see the steps).

insert into storage.buckets (id, name, public)
values ('lab-worksheets', 'lab-worksheets', false)
on conflict (id) do update set public = false;

drop policy if exists "Lab worksheets: full access can read" on storage.objects;
create policy "Lab worksheets: full access can read" on storage.objects
  for select to authenticated
  using (bucket_id = 'lab-worksheets' and (public.my_access() ->> 'level') = 'full');
