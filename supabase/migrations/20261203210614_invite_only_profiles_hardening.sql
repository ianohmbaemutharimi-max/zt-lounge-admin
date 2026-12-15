-- ============================================================================
-- Migration: Invite-only profiles hardening
-- Purpose: Fix handle_new_user to work with invite-only flow (no pending role)
--          and remove permissive policies that bypass super_admin-only controls
-- ============================================================================

-- 1. Trigger: inactive least-privilege profile; invite flow/super_admin activates & sets final role
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public, pg_temp as $$
declare v_role uuid;
begin
  select id into v_role from public.roles where name = 'admin';
  if v_role is null then
    raise exception 'admin role missing';
  end if;
  insert into public.profiles (id, user_id, full_name, role_id, is_active)
  values (new.id, new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.email),
          v_role, false)
  on conflict (user_id) do nothing;
  return new;
end $$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. Only super_admin manages profiles
drop policy if exists "Service role can insert profiles" on public.profiles;
drop policy if exists "Admins can update profiles"       on public.profiles;
drop policy if exists "Admins can view all profiles"     on public.profiles;
drop policy if exists "Users can view own profile"       on public.profiles;
