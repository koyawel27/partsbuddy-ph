-- Make account deactivation idempotent.
--
-- Repeating the request should leave the account deactivated instead of
-- raising an error. This prevents false failure messages when duplicate
-- requests happen during navigation or auth-state changes.

create or replace function public.deactivate_my_account()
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

  update public.shops
  set is_active = false
  where owner_id = caller_id;

  update public.profiles
  set
    is_active = false,
    updated_at = now()
  where id = caller_id;
end;
$$;

revoke all on function public.deactivate_my_account()
  from public, anon;

grant execute on function public.deactivate_my_account()
  to authenticated;