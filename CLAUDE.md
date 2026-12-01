# SkillDay MVP: project context

## What this is
SkillDay is a student team project for SDU course CSS 468 Digital Marketing (Project 2: MVP Development and Marketing Plan). It is a working MVP of a marketplace that connects digitally skilled university students with small businesses that need a bounded 2-8 hour digital task (website testing, spreadsheet cleanup, website content updates).

It will be demoed live in class and tested by at least 5 real users (students and business owners) in Almaty and Kaskelen, so it must work end to end and be reachable by a public link.

Core value: students get short paid tasks and a documented completion record; businesses get a clearly scoped task with a visible price and a reviewed output.

## Hard rules
- All code, comments, commit messages, docs and UI copy are in English.
- Never add AI attribution anywhere: no "Generated with Claude Code", no robot emoji, no Co-Authored-By trailers, no mention of Claude or AI in commits, PRs, code comments or docs.
- Never hand-edit generated files (for example Supabase generated types). Change the source (SQL schema) and re-run the generator, for example `supabase gen types typescript`. If the generator cannot be run, say so and give the command instead of patching the output.
- Never invent test data presented as real feedback. The `feedback` table is for real tester responses only. Seed data must be clearly labeled demo data.
- No real payments and no escrow claims. Payment is a manual step: the app shows the price breakdown and an admin marks a task "paid manually".
- Never commit secrets. Keep keys in `.env.local`; commit only `.env.example`.

## Stack
- Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui
- Supabase: Postgres, Auth (email + password), Row Level Security, Storage (optional)
- `@supabase/ssr` for auth in server components and middleware
- Deploy on Vercel
- Optional: Telegram Bot API notifications via a server route

## Roles
- `student`: has a profile with a skill category and a work sample link; must be approved by an admin before applying.
- `business`: posts tasks, reviews applicants, accepts one student, reviews delivery.
- `admin`: the team. Approves students (the reviewed roster), sees everything, marks payments as manual, cancels tasks.

## Features (MVP scope)
1. Landing page: problem, value proposition, how it works, two CTAs ("I'm a student", "I need a task done"), and a short link to a feedback form.
2. Auth: sign up as student or business, log in, log out. A trigger creates the profile row on sign up.
3. Student profile: full name, skill category, work sample URL, short bio, weekly availability note, Telegram username.
4. Business task form using the scope template: title, skill category, deliverable, inputs provided, review criteria, estimated hours (2-8), student pay in KZT, deadline.
5. Task catalogue (public list of open tasks): each card shows skill category, expected output, hours, student pay, service fee (10%), customer total, deadline. Filter by skill category.
6. Apply and accept: an approved student applies with a short message; the business accepts exactly one applicant; the task becomes `assigned`.
7. Delivery and review: the student submits a delivery link and note (`delivered`); the business reviews (rating 1-5, accepted within scope yes/no, permission to share the record) and the task becomes `reviewed`.
8. Completion record: a shareable read-only page per reviewed task (`/record/[taskId]`) showing student name, skill, task title, deliverable, hours, and review result. Visible only if the student gave share permission.
9. Admin dashboard: approve or reject students, list all tasks and statuses, mark "paid manually", cancel tasks, view feedback.
10. Feedback page `/feedback`: a short form for real testers (role, clarity score 1-5, would use, would pay, what is confusing, suggestions). Admin can export these rows as CSV for the testing evidence.

Out of scope: real payments, chat, notifications beyond optional Telegram, mobile app, reviews of businesses.

## Pricing logic
- `student_pay_kzt` is set by the business.
- `fee_percent` defaults to 10.
- `service_fee_kzt = round(student_pay_kzt * fee_percent / 100)`
- `customer_total_kzt = student_pay_kzt + service_fee_kzt`
- Example: student pay 10,000 KZT, fee 1,000 KZT, customer total 11,000 KZT.
- Compute in one shared helper, `lib/pricing.ts`, and use it everywhere. Show pay, fee and total before acceptance.

## Task status flow
`open` -> `assigned` -> `delivered` -> `reviewed`. Any state before `reviewed` can go to `cancelled` (admin or owning business).

## Database schema (create as a Supabase migration in `supabase/migrations/`)

```sql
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
```

Also add: a trigger on `auth.users` insert that creates the `profiles` row from `raw_user_meta_data` (role limited to student or business; admin is set manually in SQL), and a helper `is_admin()` security-definer function for policies.

## Row Level Security (enable on every table)
- `profiles`: users read and update their own row; admins read and update all; everyone can read basic fields of students assigned to or applying to their tasks (use a view or a narrow policy, not a blanket public read).
- `tasks`: anyone (including anonymous) can read `open` tasks; the owning business reads and writes its own; the assigned student reads their task; admins all.
- `applications`: a student inserts and reads their own (only if `approved`); the task's business reads applications for its tasks and updates their status; admins all.
- `deliveries`: the assigned student inserts and reads; the task's business reads; admins all.
- `reviews`: the task's business inserts and reads; the assigned student reads; admins all.
- `feedback`: anyone can insert; only admins can select.
- The completion record page reads through a server-side query that returns data only when `share_permission` is true.

## Suggested folder structure
```
app/
  (public)/page.tsx            landing
  (public)/tasks/page.tsx      catalogue
  (public)/feedback/page.tsx   tester feedback form
  record/[taskId]/page.tsx     completion record
  auth/ (login, signup)
  student/ (profile, my applications, deliver)
  business/ (new task, my tasks, review)
  admin/ (students, tasks, feedback)
lib/
  supabase/ (server, client, middleware helpers)
  pricing.ts
components/ (TaskCard, StatusBadge, forms)
supabase/migrations/
.env.example
```

## Environment variables (`.env.example`)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # server only, never exposed to the client
TELEGRAM_BOT_TOKEN=          # optional
TELEGRAM_ADMIN_CHAT_ID=      # optional
```

## Definition of done
- A new user can sign up as student or business, and the full flow works: post task, apply, accept, deliver, review, completion record.
- Admin approval gates students; RLS blocks cross-user access (test with two accounts).
- `npm run build` and `npm run lint` pass; no TypeScript errors.
- Deployed on Vercel with a public URL and a README that explains setup in under 10 steps.
- Mobile-friendly: testers will open it on phones.
- Seed script with clearly labeled demo tasks for the live demo only.

## Working style
- Build in small steps: schema and RLS first, then auth, then each feature. Run the app after each step.
- Keep the UI simple and clean; clarity matters more than polish because testers will judge it on first use.
- Ask before adding dependencies beyond the stack above.
