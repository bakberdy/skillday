-- Task state transitions go through transactional functions so that
-- accepting, delivering, reviewing and cancelling cannot race or be forged
-- with direct table writes.

drop policy "deliveries: assigned student inserts" on deliveries;
drop policy "reviews: business inserts for its tasks" on reviews;
drop policy "tasks: owner updates own" on tasks;
drop policy "tasks: owner deletes own" on tasks;
drop policy "applications: business updates for its tasks" on applications;

-- Accept exactly one applicant: the application becomes accepted, all others
-- rejected, and the task becomes assigned. The task row is locked so two
-- concurrent accepts cannot both succeed.
create or replace function public.accept_application(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_task_id uuid;
  v_task tasks%rowtype;
  v_app applications%rowtype;
begin
  select task_id into v_task_id from applications where id = p_application_id;
  if v_task_id is null then
    raise exception 'Application not found';
  end if;

  select * into v_task from tasks where id = v_task_id for update;
  if v_task.business_id is distinct from auth.uid() then
    raise exception 'You can only accept applicants for your own tasks';
  end if;
  if v_task.status <> 'open' then
    raise exception 'This task is no longer open';
  end if;

  select * into v_app from applications where id = p_application_id;
  if v_app.status <> 'pending' then
    raise exception 'This application is not pending';
  end if;

  update applications
  set status = case when id = p_application_id then 'accepted' else 'rejected' end
  where task_id = v_task_id;

  update tasks
  set status = 'assigned', assigned_student_id = v_app.student_id
  where id = v_task_id;
end;
$$;

-- The assigned student submits the delivery; the task becomes delivered.
create or replace function public.submit_delivery(
  p_task_id uuid,
  p_link text,
  p_note text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_task tasks%rowtype;
begin
  select * into v_task from tasks where id = p_task_id for update;
  if not found then
    raise exception 'Task not found';
  end if;
  if v_task.assigned_student_id is distinct from auth.uid() then
    raise exception 'You are not assigned to this task';
  end if;
  if v_task.status <> 'assigned' then
    raise exception 'This task is not waiting for a delivery';
  end if;
  if coalesce(trim(p_link), '') = '' then
    raise exception 'A delivery link is required';
  end if;

  insert into deliveries (task_id, student_id, link, note)
  values (p_task_id, auth.uid(), trim(p_link), nullif(trim(p_note), ''));

  update tasks set status = 'delivered' where id = p_task_id;
end;
$$;

-- The owning business reviews a delivered task; the task becomes reviewed.
create or replace function public.submit_review(
  p_task_id uuid,
  p_rating int,
  p_accepted_in_scope boolean,
  p_comment text,
  p_share_permission boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_task tasks%rowtype;
begin
  select * into v_task from tasks where id = p_task_id for update;
  if not found then
    raise exception 'Task not found';
  end if;
  if v_task.business_id is distinct from auth.uid() then
    raise exception 'You can only review your own tasks';
  end if;
  if v_task.status <> 'delivered' then
    raise exception 'This task has no delivery to review';
  end if;

  insert into reviews (task_id, rating, accepted_in_scope, comment, share_permission)
  values (
    p_task_id, p_rating, p_accepted_in_scope,
    nullif(trim(p_comment), ''), coalesce(p_share_permission, false)
  );

  update tasks set status = 'reviewed' where id = p_task_id;
end;
$$;

-- The owning business or an admin cancels a task that is not yet reviewed.
create or replace function public.cancel_task(p_task_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_task tasks%rowtype;
begin
  select * into v_task from tasks where id = p_task_id for update;
  if not found then
    raise exception 'Task not found';
  end if;
  if v_task.business_id is distinct from auth.uid() and not public.is_admin() then
    raise exception 'You cannot cancel this task';
  end if;
  if v_task.status in ('reviewed', 'cancelled') then
    raise exception 'This task can no longer be cancelled';
  end if;

  update tasks set status = 'cancelled' where id = p_task_id;
end;
$$;

revoke all on function public.accept_application(uuid) from public, anon;
revoke all on function public.submit_delivery(uuid, text, text) from public, anon;
revoke all on function public.submit_review(uuid, int, boolean, text, boolean) from public, anon;
revoke all on function public.cancel_task(uuid) from public, anon;

grant execute on function public.accept_application(uuid) to authenticated;
grant execute on function public.submit_delivery(uuid, text, text) to authenticated;
grant execute on function public.submit_review(uuid, int, boolean, text, boolean) to authenticated;
grant execute on function public.cancel_task(uuid) to authenticated;
