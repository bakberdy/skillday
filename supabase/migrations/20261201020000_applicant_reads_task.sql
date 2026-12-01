-- A student can keep reading a task they applied to, even after it is no longer open.
create policy "tasks: applicant reads"
  on tasks for select to authenticated
  using (
    exists (
      select 1 from public.applications a
      where a.task_id = tasks.id and a.student_id = auth.uid()
    )
  );
