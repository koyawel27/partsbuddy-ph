-- Private storage bucket for Rider profile photos.
-- Files are stored under:
--   <auth-user-id>/<generated-file-name>
--
-- Only the authenticated account owner can read or modify files
-- inside their own folder.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'profile-avatars',
  'profile-avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Users can view own profile avatars"
  on storage.objects;

drop policy if exists "Users can upload own profile avatars"
  on storage.objects;

drop policy if exists "Users can update own profile avatars"
  on storage.objects;

drop policy if exists "Users can delete own profile avatars"
  on storage.objects;

create policy "Users can view own profile avatars"
on storage.objects
for select
to authenticated
using (
  public.current_user_is_active()
  and bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can upload own profile avatars"
on storage.objects
for insert
to authenticated
with check (
  public.current_user_is_active()
  and bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can update own profile avatars"
on storage.objects
for update
to authenticated
using (
  public.current_user_is_active()
  and bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  public.current_user_is_active()
  and bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can delete own profile avatars"
on storage.objects
for delete
to authenticated
using (
  public.current_user_is_active()
  and bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);