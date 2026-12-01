-- SkillDay DEMO PEOPLE AND FEEDBACK. For demonstrations only.
--
-- Fills the app with realistic-looking sample data so it does not look empty
-- when shown to people who know it is a demo:
--   * 6 student accounts (5 approved, 1 awaiting approval)
--   * 4 business accounts
--   * 15 feedback rows with Kazakh names and mixed Kazakh, Russian and English text
--
-- This data is NOT real tester feedback and must never be exported, cited or
-- shown as evidence of real user testing. All rows use fixed ids so that
-- supabase/reset_demo.sql removes exactly this data and nothing else.
--
-- A random password is generated for the accounts and printed in the notices
-- of the SQL Editor, so no password is stored in this repository.
-- Safe to run twice: existing rows are kept.

do $$
declare
  v_user uuid;
  v_email text;
  v_meta jsonb;
  v_password text := translate(encode(extensions.gen_random_bytes(12), 'base64'), '/+=', 'xyz');
  v_created int := 0;
begin
  for v_user, v_email, v_meta in
    select * from (values
      ('00000000-0000-4000-8000-000000000111'::uuid, 'aigerim.saparova@skillday.demo',
        '{"role":"student","full_name":"Aigerim Saparova","university":"SDU University"}'::jsonb),
      ('00000000-0000-4000-8000-000000000112'::uuid, 'nurlan.zhaksylykov@skillday.demo',
        '{"role":"student","full_name":"Nurlan Zhaksylykov","university":"SDU University"}'::jsonb),
      ('00000000-0000-4000-8000-000000000113'::uuid, 'dana.mukhametzhanova@skillday.demo',
        '{"role":"student","full_name":"Dana Mukhametzhanova","university":"KBTU"}'::jsonb),
      ('00000000-0000-4000-8000-000000000114'::uuid, 'yerlan.abenov@skillday.demo',
        '{"role":"student","full_name":"Yerlan Abenov","university":"SDU University"}'::jsonb),
      ('00000000-0000-4000-8000-000000000115'::uuid, 'aruzhan.kassymova@skillday.demo',
        '{"role":"student","full_name":"Aruzhan Kassymova","university":"Narxoz University"}'::jsonb),
      ('00000000-0000-4000-8000-000000000116'::uuid, 'dias.omarov@skillday.demo',
        '{"role":"student","full_name":"Dias Omarov","university":"SDU University"}'::jsonb),
      ('00000000-0000-4000-8000-000000000121'::uuid, 'madina.tleubayeva@skillday.demo',
        '{"role":"business","full_name":"Madina Tleubayeva","business_name":"Tleubayeva Flowers"}'::jsonb),
      ('00000000-0000-4000-8000-000000000122'::uuid, 'alikhan.bekmuratov@skillday.demo',
        '{"role":"business","full_name":"Alikhan Bekmuratov","business_name":"Bekmuratov Auto Service"}'::jsonb),
      ('00000000-0000-4000-8000-000000000123'::uuid, 'zhansaya.nurpeisova@skillday.demo',
        '{"role":"business","full_name":"Zhansaya Nurpeisova","business_name":"Kaskelen Sweets"}'::jsonb),
      ('00000000-0000-4000-8000-000000000124'::uuid, 'arman.sultanbekov@skillday.demo',
        '{"role":"business","full_name":"Arman Sultanbekov","business_name":"Sultanbekov Print Studio"}'::jsonb)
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

  -- Profile rows are created by the on_auth_user_created trigger.
  update profiles set approved = true, skill_category = 'Website testing',
    skill_sample_url = 'https://example.com/aigerim-saparova',
    bio = 'Third-year IT student. I test websites on phones and write clear bug reports.',
    availability = 'Weekdays after 18:00', telegram_username = 'aigerim_s'
  where id = '00000000-0000-4000-8000-000000000111';

  update profiles set approved = true, skill_category = 'Spreadsheet cleanup',
    skill_sample_url = 'https://example.com/nurlan-zhaksylykov',
    bio = 'Information systems student. I clean and structure price lists and customer tables.',
    availability = 'Weekends', telegram_username = 'nurlan_zh'
  where id = '00000000-0000-4000-8000-000000000112';

  update profiles set approved = true, skill_category = 'Website content updates',
    skill_sample_url = 'https://example.com/dana-mukhametzhanova',
    bio = 'I update product pages and write short texts in Kazakh, Russian and English.',
    availability = 'Tuesday to Thursday evenings', telegram_username = 'dana_m'
  where id = '00000000-0000-4000-8000-000000000113';

  update profiles set approved = true, skill_category = 'Website testing',
    skill_sample_url = 'https://example.com/yerlan-abenov',
    bio = 'Computer science student interested in quality assurance.',
    availability = 'Weekday evenings and Sunday', telegram_username = 'yerlan_a'
  where id = '00000000-0000-4000-8000-000000000114';

  update profiles set approved = true, skill_category = 'Spreadsheet cleanup',
    skill_sample_url = 'https://example.com/aruzhan-kassymova',
    bio = 'Accounting student comfortable with Excel and Google Sheets.',
    availability = 'Afternoons', telegram_username = 'aruzhan_k'
  where id = '00000000-0000-4000-8000-000000000115';

  update profiles set approved = false, skill_category = 'Website content updates',
    skill_sample_url = 'https://example.com/dias-omarov',
    bio = 'First-year student looking for my first paid task.',
    availability = 'Flexible', telegram_username = 'dias_o'
  where id = '00000000-0000-4000-8000-000000000116';

  if v_created > 0 then
    raise notice 'Password for the demo people accounts: %', v_password;
  else
    raise notice 'Demo people already exist; their password is unchanged.';
  end if;
end $$;

-- Feedback ---------------------------------------------------------------------
-- Fixed ids (prefix f0000000-) let reset_demo.sql delete exactly these rows.
insert into feedback (
  id, tester_name, tester_role, clarity_score, would_use, would_pay,
  confusing, suggestions, created_at
) values
  ('f0000000-0000-4000-8000-000000000001', 'Aigerim Saparova', 'student', 5, true, null,
    'Ештеңе түсініксіз болған жоқ, бәрі анық.',
    'Тапсырмалар тізімінде мерзім бойынша сұрыптау болса, өте жақсы болар еді.',
    now() - interval '9 days'),
  ('f0000000-0000-4000-8000-000000000002', 'Nurlan Zhaksylykov', 'student', 4, true, null,
    'тіркелгеннен кейін админ растағанша не істеу керегі бірден түсінікті болмады',
    'Растау күтіп тұрғанда экранда түсіндірме мәтін көрсетсеңіздер екен.',
    now() - interval '9 days' + interval '3 hours'),
  ('f0000000-0000-4000-8000-000000000003', 'Madina Tleubayeva', 'business', 5, true, true,
    'Төлем қолмен жасалатыны алғашында түсініксіз көрінді, кейін оқып түсіндім.',
    'Тапсырма үлгісі өте ыңғайлы. Бағаны бірден көру ұнады.',
    now() - interval '8 days'),
  ('f0000000-0000-4000-8000-000000000004', 'Dana Mukhametzhanova', 'student', 4, true, null,
    'не сразу поняла где указать ссылку на работу',
    'Добавьте пример хорошей ссылки на портфолио.',
    now() - interval '8 days' + interval '5 hours'),
  ('f0000000-0000-4000-8000-000000000005', 'Alikhan Bekmuratov', 'business', 3, true, false,
    'Орындаушының профилін көбірек көргім келді, бұрынғы жұмыстары қайда.',
    'Студенттің аяқталған тапсырмалар санын көрсетіңіздер.',
    now() - interval '7 days'),
  ('f0000000-0000-4000-8000-000000000006', 'Yerlan Abenov', 'student', 5, true, null,
    'nothing really, the flow from applying to delivering is clear',
    'A short reminder befor the deadline would help.',
    now() - interval '7 days' + interval '2 hours'),
  ('f0000000-0000-4000-8000-000000000007', 'Zhansaya Nurpeisova', 'business', 4, true, true,
    'Мен жұмыс көлемінде қабылданды дегеннің не екенін бірден түсінбедім.',
    'Осы сұраққа қысқа түсініктеме қосыңыз.',
    now() - interval '6 days'),
  ('f0000000-0000-4000-8000-000000000008', 'Aruzhan Kassymova', 'student', 5, true, null,
    'Сайт телефонда жақсы ашылады, бірақ Жіберу батырмасы кішкентай.',
    'Батырмаларды үлкейтсеңіздер, саусақпен басуға ыңғайлы болдаы.',
    now() - interval '6 days' + interval '4 hours'),
  ('f0000000-0000-4000-8000-000000000009', 'Arman Sultanbekov', 'business', 4, true, true,
    'Непонятно, что происходит после того, как я выбрал студнета.',
    'пришлите уведомление в Telegram, когда студент сдал работу',
    now() - interval '5 days'),
  ('f0000000-0000-4000-8000-000000000010', 'Gulnara Iskakova', 'other', 4, false, false,
    'Бәрі түсінікті, бірақ мен үшін қызмет қажет емес.',
    'Басқа университеттердің студенттері де қосылса, құптар едім.',
    now() - interval '5 days' + interval '6 hours'),
  ('f0000000-0000-4000-8000-000000000011', 'Dias Omarov', 'student', 3, true, null,
    'Не знаю сколько ждать одобрения от администратора',
    'Покажите примерное время проверки профиля.',
    now() - interval '4 days'),
  ('f0000000-0000-4000-8000-000000000012', 'Bauyrzhan Serikbayev', 'business', 5, true, true,
    'Ештеңе жоқ, тапсырманы 5 минутта орналастырдым.',
    'Қайталанатын тапсырмаларды көшіріп алу мүмкіндігі болса жақсы.',
    now() - interval '3 days'),
  ('f0000000-0000-4000-8000-000000000013', 'Aizhan Kenzhebayeva', 'student', 4, true, null,
    'Бағаның комиссиясы қалай есептелетінін оқығанша түсінбедім.',
    'Комиссия есебін тапсырма картасында қысқаша көрсетіңіздер.',
    now() - interval '3 days' + interval '3 hours'),
  ('f0000000-0000-4000-8000-000000000014', 'Timur Dauletov', 'business', 2, false, false,
    'too many fields in the task form for a vry small task',
    'Make the form shorter and let me add details later.',
    now() - interval '2 days'),
  ('f0000000-0000-4000-8000-000000000015', 'Saltanat Zhumabayeva', 'student', 5, true, null,
    'Все понятно. Страница с записью о выполненной работе очень пригодится для резюме.',
    'Можно добавить кнопку Поделиться для записи.',
    now() - interval '1 day')
on conflict (id) do nothing;
