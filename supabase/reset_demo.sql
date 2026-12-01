-- Removes everything created by supabase/seed.sql: the three demo accounts,
-- their profiles, and all tasks, applications, deliveries and reviews that
-- belong to them. Real users and the feedback table are not touched.
-- Run in the Supabase SQL Editor.

do $$
declare
  v_demo_ids uuid[] := array[
    '00000000-0000-4000-8000-0000000000a1'::uuid,
    '00000000-0000-4000-8000-0000000000b1'::uuid,
    '00000000-0000-4000-8000-0000000000b2'::uuid
  ];
begin
  -- Tasks cascade to applications, deliveries and reviews.
  delete from tasks
  where business_id = any (v_demo_ids)
     or assigned_student_id = any (v_demo_ids);

  delete from applications where student_id = any (v_demo_ids);

  -- Deleting the auth users cascades to their profiles.
  delete from auth.users where id = any (v_demo_ids);
end $$;
