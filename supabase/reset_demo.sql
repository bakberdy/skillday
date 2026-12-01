-- Removes everything created by supabase/seed.sql and supabase/demo_people.sql:
-- the demo accounts, their profiles, all tasks, applications, deliveries and
-- reviews that belong to them, and the 15 sample feedback rows. Real users and
-- real feedback are not touched.
-- Run in the Supabase SQL Editor.

do $$
declare
  v_demo_ids uuid[] := array[
    '00000000-0000-4000-8000-0000000000a1'::uuid,
    '00000000-0000-4000-8000-0000000000b1'::uuid,
    '00000000-0000-4000-8000-0000000000b2'::uuid
  ] || array(
    -- People created by supabase/demo_people.sql.
    select id from auth.users
    where id::text like '00000000-0000-4000-8000-0000000001%'
  );
begin
  -- Sample feedback created by supabase/demo_people.sql (fixed id prefix).
  -- Real tester feedback has random ids and is never touched.
  delete from feedback where id::text like 'f0000000-0000-4000-8000-%';

  -- Tasks cascade to applications, deliveries and reviews.
  delete from tasks
  where business_id = any (v_demo_ids)
     or assigned_student_id = any (v_demo_ids);

  delete from applications where student_id = any (v_demo_ids);

  -- Deleting the auth users cascades to their profiles.
  delete from auth.users where id = any (v_demo_ids);
end $$;
