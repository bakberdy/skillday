-- SkillDay DEMO DATA. For the live demo only: do not run this on a project
-- that real testers use unless you want these accounts and tasks to appear.
--
-- Creates three clearly labelled demo accounts (a business, an approved
-- student and a student awaiting approval) and seven demo tasks whose titles
-- start with "[DEMO]". Nothing here touches the feedback table.
-- Remove everything again with supabase/reset_demo.sql.
--
-- Demo password for all three accounts: DemoPass-2026
-- Run in the Supabase SQL Editor. Safe to run twice.

do $$
declare
  v_business uuid := '00000000-0000-4000-8000-0000000000a1';
  v_student uuid := '00000000-0000-4000-8000-0000000000b1';
  v_pending uuid := '00000000-0000-4000-8000-0000000000b2';
  v_user uuid;
  v_email text;
  v_meta jsonb;
  v_password text := 'DemoPass-2026';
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

  if not exists (select 1 from tasks where business_id = v_business) then
    insert into tasks (
      business_id, title, skill_category, deliverable, inputs,
      review_criteria, est_hours, student_pay_kzt, deadline
    ) values
      (v_business, '[DEMO] Test our online booking form on phone and laptop', 'Website testing',
        'A written report listing every bug or confusing step, with screenshots, tested on one phone and one laptop.',
        'Link to the booking page and a test promo code.',
        'At least 10 steps tested, each issue has a screenshot and clear reproduction steps.',
        3, 9000, current_date + 7),
      (v_business, '[DEMO] Check the checkout flow of our web shop', 'Website testing',
        'A checklist of the checkout flow with pass or fail for each step and notes on anything unclear.',
        'Shop link and a test card number for the sandbox.',
        'Every checkout step covered; failures include browser, device and steps to repeat.',
        4, 12000, current_date + 10),
      (v_business, '[DEMO] Clean up our customer contact spreadsheet', 'Spreadsheet cleanup',
        'One Google Sheet with duplicates removed, phone numbers in one format and names in proper case.',
        'A Google Sheet with about 800 rows, shared with edit access.',
        'No duplicate phone numbers, a consistent +7 format, and an untouched copy of the original tab.',
        3, 8000, current_date + 5),
      (v_business, '[DEMO] Merge three monthly sales sheets into one table', 'Spreadsheet cleanup',
        'A single sheet with all months combined, consistent column names and a simple monthly total row.',
        'Three Excel files, one per month.',
        'Row counts match the sources, totals match the originals, columns are named consistently.',
        5, 15000, current_date + 12),
      (v_business, '[DEMO] Update opening hours and prices on our website', 'Website content updates',
        'The website pages updated with the new opening hours and the new price list, then a link to each changed page.',
        'A Google Doc with the new texts and prices, and editor access to the site.',
        'All listed pages updated, no typos, prices match the document exactly.',
        2, 6000, current_date + 4),
      (v_business, '[DEMO] Add five new menu items with photos to our site', 'Website content updates',
        'Five new menu entries with descriptions and optimised photos published on the menu page.',
        'Photos in a shared folder and a text file with the descriptions.',
        'Images load fast and look right on mobile; text matches the provided file.',
        4, 11000, current_date + 9),
      (v_business, '[DEMO] Proofread and fix broken links on our About pages', 'Website content updates',
        'A list of broken links and typos found, plus the fixes applied on each page.',
        'Editor access to the website.',
        'No broken links remain on the About pages, and every fix is listed.',
        2, 5000, current_date + 6);
  end if;
end $$;
