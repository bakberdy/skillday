-- 1. A student cannot be approved before the profile has a skill category and
--    a work sample link. Plain SQL run without a user (seed scripts, manual
--    fixes) is exempt.
-- 2. A task past its deadline no longer accepts applications.

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role
       or new.approved is distinct from old.approved then
      raise exception 'Only an admin can change role or approval';
    end if;
  end if;

  if auth.uid() is not null
     and new.role = 'student'
     and new.approved
     and not old.approved
     and (new.skill_category is null or new.skill_sample_url is null) then
    raise exception 'A student needs a skill category and a work sample before approval';
  end if;

  return new;
end;
$$;

create or replace function public.task_is_open(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tasks
    where id = p_task_id
      and status = 'open'
      and (deadline is null or deadline >= current_date)
  );
$$;
