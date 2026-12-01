-- Policies on tasks, profiles and applications referenced each other through
-- inline subqueries, which Postgres rejects as infinite recursion. The
-- cross-table lookups now live in security-definer helper functions.

create or replace function public.is_business()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'business'
  );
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
    where id = p_task_id and status = 'open'
  );
$$;

create or replace function public.has_applied(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.applications
    where task_id = p_task_id and student_id = auth.uid()
  );
$$;

-- True when the profile belongs to a student who applied to, or was assigned
-- to, a task owned by the current user.
create or replace function public.is_my_applicant(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tasks t
    left join public.applications a on a.task_id = t.id
    where t.business_id = auth.uid()
      and (a.student_id = p_profile_id or t.assigned_student_id = p_profile_id)
  );
$$;

-- True when the profile owns a task assigned to the current user.
create or replace function public.is_my_task_owner(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tasks
    where assigned_student_id = auth.uid() and business_id = p_profile_id
  );
$$;

drop policy "profiles: business reads its applicants" on profiles;
drop policy "profiles: assigned student reads task owner" on profiles;
drop policy "tasks: business inserts own" on tasks;
drop policy "tasks: applicant reads" on tasks;
drop policy "applications: student inserts own" on applications;

create policy "profiles: business reads its applicants"
  on profiles for select to authenticated
  using (public.is_my_applicant(id));

create policy "profiles: assigned student reads task owner"
  on profiles for select to authenticated
  using (public.is_my_task_owner(id));

create policy "tasks: business inserts own"
  on tasks for insert to authenticated
  with check (business_id = auth.uid() and public.is_business());

create policy "tasks: applicant reads"
  on tasks for select to authenticated
  using (public.has_applied(id));

create policy "applications: student inserts own"
  on applications for insert to authenticated
  with check (
    student_id = auth.uid()
    and public.is_approved_student()
    and public.task_is_open(task_id)
  );
