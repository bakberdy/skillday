-- SkillDay PILOT TASKS: the real starting catalogue, posted by the SkillDay
-- team itself. They are real offers: when a student is accepted, the team
-- delivers the inputs, reviews the work and pays the student manually.
--
-- Before running, create the owner account (a normal "business" sign-up with a
-- strong password that only the team knows) and put its email below.
-- Do not commit the real email address.
-- Cancel any task you cannot honour from /admin/tasks. Safe to run twice.

do $$
declare
  v_owner_email text := 'REPLACE_WITH_TEAM_ACCOUNT_EMAIL';
  v_owner uuid;
begin
  select u.id into v_owner
  from auth.users u
  join profiles p on p.id = u.id
  where u.email = v_owner_email and p.role = 'business';

  if v_owner is null then
    raise exception 'No business account found for %. Sign up first, then run again.', v_owner_email;
  end if;

  if exists (select 1 from tasks where business_id = v_owner) then
    raise notice 'The owner already has tasks. Nothing inserted.';
    return;
  end if;

  insert into tasks (
    business_id, title, skill_category, deliverable, inputs,
    review_criteria, est_hours, student_pay_kzt, deadline
  ) values
    (v_owner, 'Test the SkillDay sign-up and task flow on your phone', 'Website testing',
      'A written report of every bug or confusing step you meet while signing up and browsing tasks, with a screenshot for each issue.',
      'The SkillDay web address and a test account the team creates for you.',
      'At least 10 steps tested on one real phone; every issue has a screenshot and the steps to repeat it.',
      3, 9000, current_date + 30),
    (v_owner, 'Check SkillDay in Chrome, Safari and Firefox', 'Website testing',
      'A checklist with pass or fail for each main page in three browsers, plus notes and screenshots for anything that looks or works differently.',
      'The SkillDay web address and a test account.',
      'All main pages covered in all three browsers; each failure names the browser, the page and how to repeat it.',
      4, 12000, current_date + 30),
    (v_owner, 'Clean up the tester contact spreadsheet', 'Spreadsheet cleanup',
      'One Google Sheet with duplicate rows removed, phone numbers in a single +7 format and names in proper case.',
      'A Google Sheet with about 150 tester contacts, shared with edit access after you are accepted.',
      'No duplicate contacts, one consistent phone format, and an untouched copy of the original tab.',
      3, 8000, current_date + 35),
    (v_owner, 'Merge three survey result sheets into one table', 'Spreadsheet cleanup',
      'A single Google Sheet that combines three survey exports with consistent column names, plus a summary tab with the number of answers per question.',
      'Three CSV exports of survey answers, shared after you are accepted.',
      'Row counts match the three sources, column names are consistent and the summary numbers are correct.',
      5, 15000, current_date + 35),
    (v_owner, 'Proofread the SkillDay landing page', 'Website content updates',
      'A list of typos, unclear sentences and wording problems on the landing page, each with a suggested fix.',
      'The SkillDay landing page address.',
      'Every section read, each suggestion is specific and written in clear English.',
      2, 5000, current_date + 30),
    (v_owner, 'Rewrite the "How it works" section in plainer English', 'Website content updates',
      'A Google Doc with a rewritten "How it works" section: four short steps, each at most two sentences.',
      'The current section text, shared after you are accepted.',
      'Same meaning as the original, easier to read, and no step longer than two sentences.',
      2, 6000, current_date + 30),
    (v_owner, 'Translate the SkillDay landing page into Russian', 'Website content updates',
      'A Google Doc with the full landing page text translated into natural Russian, section by section.',
      'The landing page text, shared after you are accepted.',
      'Every section translated, natural wording and the same meaning as the English text.',
      4, 11000, current_date + 40);
end $$;
