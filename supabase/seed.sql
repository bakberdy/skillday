-- SkillDay DEMO ACCOUNTS. For the live demo only.
--
-- Creates three clearly labelled demo accounts: a business, an approved
-- student and a student awaiting approval. It creates no tasks: post a task as
-- the demo business during the demo, and use supabase/pilot_tasks.sql for the
-- real catalogue. Nothing here touches the feedback table.
-- Remove the accounts again with supabase/reset_demo.sql.
--
-- A random password is generated when the accounts are created and printed in
-- the notices of the SQL Editor, so no password is stored in this repository.
-- Never use these accounts for real work. Run in the Supabase SQL Editor.
-- Safe to run twice: existing accounts keep their password.

do $$
declare
  v_business uuid := '00000000-0000-4000-8000-0000000000a1';
  v_student uuid := '00000000-0000-4000-8000-0000000000b1';
  v_pending uuid := '00000000-0000-4000-8000-0000000000b2';
  v_user uuid;
  v_email text;
  v_meta jsonb;
  v_password text := translate(encode(extensions.gen_random_bytes(12), 'base64'), '/+=', 'xyz');
  v_created int := 0;
begin
  for v_user, v_email, v_meta in
    select * from (values
      (v_business, 'demo-business@skillday.demo',
        '{"role":"business","full_name":"Demo Business Owner (demo data)","business_name":"Demo Coffee House (demo data)"}'::jsonb),
      (v_student, 'demo-student@skillday.demo',
        '{"role":"student","full_name":"Demo Student (demo data)","university":"Demo University"}'::jsonb),
      (v_pending, 'demo-pending@skillday.demo',
        '{"role":"student","full_name":"Demo Pending Student (demo data)","university":"Demo University"}'::jsonb)
    ) as t(id, email, meta)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', v_user, 'authenticated', 'authenticated',
      v_email, extensions.crypt(v_password, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb, v_meta, now(), now(),
      '', '', '', ''
    ) on conflict (id) do nothing;
    if found then
      v_created := v_created + 1;
    end if;

    insert into auth.identities (
      id, user_id, provider_id, provider, identity_data,
      last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_user, v_user::text, 'email',
      jsonb_build_object('sub', v_user::text, 'email', v_email, 'email_verified', true),
      now(), now(), now()
    ) on conflict (provider_id, provider) do nothing;
  end loop;

  -- The profile rows are created by the on_auth_user_created trigger.
  update profiles
  set approved = true,
      skill_category = 'Website testing',
      skill_sample_url = 'https://example.com/demo-work-sample',
      bio = 'Demo profile. This account is demo data.',
      availability = 'Demo availability: weekday evenings'
  where id = v_student;

  update profiles
  set skill_category = 'Spreadsheet cleanup',
      skill_sample_url = 'https://example.com/demo-pending-sample'
  where id = v_pending;

  if v_created > 0 then
    raise notice 'Demo password for the demo accounts: %', v_password;
  else
    raise notice 'Demo accounts already exist; their password is unchanged.';
  end if;
end $$;
