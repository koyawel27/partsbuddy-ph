-- Allow an authenticated user to reactivate their own PartsPH account.
--
-- Reactivation restores only the user profile.
-- Shop Owners must manually reopen their shop afterward so we do not
-- accidentally republish a shop that was intentionally left closed.

create or replace function public.reactivate_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_id uuid := auth.uid();
begin
  if caller_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = caller_id
  ) then
    raise exception 'Profile not found'
      using errcode = 'P0002';
  end if;

  update public.profiles
  set
    is_active = true,
    updated_at = now()
  where id = caller_id;
end;
$$;

revoke all on function public.reactivate_my_account()
  from public, anon;

grant execute on function public.reactivate_my_account()
  to authenticated;