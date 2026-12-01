-- SkillDay MVP: initial schema, profile trigger, helpers and Row Level Security.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student','business','admin')),
  full_name text not null,
  university text,
  business_name text,
  skill_category text,
  skill_sample_url text,
  bio text,
  availability text,
  telegram_username text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references profiles(id),
  title text not null,
  skill_category text not null,
  deliverable text not null,
  inputs text,
  review_criteria text not null,
  est_hours int not null check (est_hours between 2 and 8),
  student_pay_kzt int not null check (student_pay_kzt > 0),
  fee_percent int not null default 10,
  deadline date,
  status text not null default 'open'
    check (status in ('open','assigned','delivered','reviewed','cancelled')),
  assigned_student_id uuid references profiles(id),
  paid_manually boolean not null default false,
  created_at timestamptz not null default now()
);

create table applications (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  student_id uuid not null references profiles(id),
  message text,
  status text not null default 'pending'
    check (status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now(),
  unique (task_id, student_id)
);

create table deliveries (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null unique references tasks(id) on delete cascade,
  student_id uuid not null references profiles(id),
  link text not null,
  note text,
  submitted_at timestamptz not null default now()
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null unique references tasks(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  accepted_in_scope boolean not null,
  comment text,
  share_permission boolean not null default false,
  created_at timestamptz not null default now()
);

create table feedback (
  id uuid primary key default gen_random_uuid(),
  tester_name text,
  tester_role text not null check (tester_role in ('student','business','other')),
  clarity_score int check (clarity_score between 1 and 5),
  would_use boolean,
  would_pay boolean,
  confusing text,
  suggestions text,
  created_at timestamptz not null default now()
);

create index tasks_business_id_idx on tasks (business_id);
create index tasks_status_idx on tasks (status);
create index tasks_assigned_student_id_idx on tasks (assigned_student_id);
create index applications_task_id_idx on applications (task_id);
create index applications_student_id_idx on applications (student_id);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

-- True when the current user is an admin. Security definer so that RLS
-- policies on `profiles` can call it without recursing into themselves.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- True when the current user is an approved student.
create or replace function public.is_approved_student()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'student' and approved
  );
$$;

-- True when the current user owns the given task.
create or replace function public.owns_task(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tasks
    where id = p_task_id and business_id = auth.uid()
  );
$$;

-- True when the current user is the student assigned to the given task.
create or replace function public.is_assigned_to_task(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tasks
    where id = p_task_id and assigned_student_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- Profile creation on sign up
-- ---------------------------------------------------------------------------

-- Creates the profile row from raw_user_meta_data. Role is limited to
-- student or business; admins are promoted manually in SQL.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  new_role text := case
    when meta->>'role' in ('student','business') then meta->>'role'
    else 'student'
  end;
begin
  insert into public.profiles (
    id, role, full_name, university, business_name,
    skill_category, skill_sample_url, bio, availability, telegram_username
  ) values (
    new.id,
    new_role,
    coalesce(nullif(trim(meta->>'full_name'), ''), split_part(new.email, '@', 1)),
    nullif(trim(meta->>'university'), ''),
    nullif(trim(meta->>'business_name'), ''),
    nullif(trim(meta->>'skill_category'), ''),
    nullif(trim(meta->>'skill_sample_url'), ''),
    nullif(trim(meta->>'bio'), ''),
    nullif(trim(meta->>'availability'), ''),
    nullif(trim(meta->>'telegram_username'), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Guards: columns that only admins (or SQL run without a user) may change
-- ---------------------------------------------------------------------------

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
  return new;
end;
$$;

create trigger guard_profile_update
  before update on profiles
  for each row execute function public.guard_profile_update();

create or replace function public.guard_task_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.paid_manually is distinct from old.paid_manually
       or new.fee_percent is distinct from old.fee_percent
       or new.business_id is distinct from old.business_id then
      raise exception 'Only an admin can change payment, fee or owner';
    end if;
  end if;
  return new;
end;
$$;

create trigger guard_task_update
  before update on tasks
  for each row execute function public.guard_task_update();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table profiles enable row level security;
alter table tasks enable row level security;
alter table applications enable row level security;
alter table deliveries enable row level security;
alter table reviews enable row level security;
alter table feedback enable row level security;

-- profiles ------------------------------------------------------------------

create policy "profiles: read own"
  on profiles for select to authenticated
  using (id = auth.uid());

create policy "profiles: admin read all"
  on profiles for select to authenticated
  using (public.is_admin());

-- A business can read students who applied to, or are assigned to, its tasks.
create policy "profiles: business reads its applicants"
  on profiles for select to authenticated
  using (
    exists (
      select 1
      from public.tasks t
      left join public.applications a on a.task_id = t.id
      where t.business_id = auth.uid()
        and (a.student_id = profiles.id or t.assigned_student_id = profiles.id)
    )
  );

-- A student can read the business that owns a task they are assigned to.
create policy "profiles: assigned student reads task owner"
  on profiles for select to authenticated
  using (
    exists (
      select 1 from public.tasks t
      where t.assigned_student_id = auth.uid()
        and t.business_id = profiles.id
    )
  );

create policy "profiles: update own"
  on profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles: admin update all"
  on profiles for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- tasks ---------------------------------------------------------------------

create policy "tasks: anyone reads open"
  on tasks for select to anon, authenticated
  using (status = 'open');

create policy "tasks: owner reads own"
  on tasks for select to authenticated
  using (business_id = auth.uid());

create policy "tasks: assigned student reads"
  on tasks for select to authenticated
  using (assigned_student_id = auth.uid());

create policy "tasks: admin reads all"
  on tasks for select to authenticated
  using (public.is_admin());

create policy "tasks: business inserts own"
  on tasks for insert to authenticated
  with check (
    business_id = auth.uid()
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'business'
    )
  );

create policy "tasks: owner updates own"
  on tasks for update to authenticated
  using (business_id = auth.uid())
  with check (business_id = auth.uid());

create policy "tasks: admin updates all"
  on tasks for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "tasks: owner deletes own"
  on tasks for delete to authenticated
  using (business_id = auth.uid() and status = 'open');

create policy "tasks: admin deletes all"
  on tasks for delete to authenticated
  using (public.is_admin());

-- applications --------------------------------------------------------------

create policy "applications: student inserts own"
  on applications for insert to authenticated
  with check (
    student_id = auth.uid()
    and public.is_approved_student()
    and exists (
      select 1 from public.tasks
      where id = task_id and status = 'open'
    )
  );

create policy "applications: student reads own"
  on applications for select to authenticated
  using (student_id = auth.uid());

create policy "applications: business reads for its tasks"
  on applications for select to authenticated
  using (public.owns_task(task_id));

create policy "applications: business updates for its tasks"
  on applications for update to authenticated
  using (public.owns_task(task_id))
  with check (public.owns_task(task_id));

create policy "applications: admin all"
  on applications for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- deliveries ----------------------------------------------------------------

create policy "deliveries: assigned student inserts"
  on deliveries for insert to authenticated
  with check (
    student_id = auth.uid()
    and public.is_assigned_to_task(task_id)
  );

create policy "deliveries: student reads own"
  on deliveries for select to authenticated
  using (student_id = auth.uid());

create policy "deliveries: business reads for its tasks"
  on deliveries for select to authenticated
  using (public.owns_task(task_id));

create policy "deliveries: admin all"
  on deliveries for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- reviews -------------------------------------------------------------------

create policy "reviews: business inserts for its tasks"
  on reviews for insert to authenticated
  with check (public.owns_task(task_id));

create policy "reviews: business reads for its tasks"
  on reviews for select to authenticated
  using (public.owns_task(task_id));

create policy "reviews: assigned student reads"
  on reviews for select to authenticated
  using (public.is_assigned_to_task(task_id));

create policy "reviews: admin all"
  on reviews for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- feedback ------------------------------------------------------------------

create policy "feedback: anyone inserts"
  on feedback for insert to anon, authenticated
  with check (true);

create policy "feedback: admin reads"
  on feedback for select to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Completion record (public, share-gated)
-- ---------------------------------------------------------------------------

-- Returns one row only when the task is reviewed and the business granted
-- share permission; otherwise returns nothing. Callable by anonymous users.
create or replace function public.get_completion_record(p_task_id uuid)
returns table (
  task_id uuid,
  student_name text,
  skill_category text,
  title text,
  deliverable text,
  est_hours int,
  rating int,
  accepted_in_scope boolean,
  comment text
)
language sql
stable
security definer
set search_path = public
as $$
  select t.id, p.full_name, t.skill_category, t.title, t.deliverable,
         t.est_hours, r.rating, r.accepted_in_scope, r.comment
  from public.tasks t
  join public.reviews r on r.task_id = t.id
  join public.profiles p on p.id = t.assigned_student_id
  where t.id = p_task_id
    and t.status = 'reviewed'
    and r.share_permission;
$$;

revoke all on function public.get_completion_record(uuid) from public;
grant execute on function public.get_completion_record(uuid) to anon, authenticated;
