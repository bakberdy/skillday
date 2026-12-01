# SkillDay MVP

SkillDay connects digitally skilled university students with small businesses
that need a bounded 2-8 hour digital task (website testing, spreadsheet
cleanup, website content updates). Built for SDU CSS 468 Digital Marketing,
Project 2.

Stack: Next.js 16 (App Router, TypeScript), Tailwind CSS, shadcn/ui, Supabase
(Postgres, Auth, Row Level Security), `@supabase/ssr`, zod, deployed on Vercel.

See [CLAUDE.md](CLAUDE.md) for the product scope, schema and rules.

## How it works

1. A business posts a task using the scope template and sees the price
   breakdown (student pay + 10% service fee = customer total).
2. A student signs up, completes the profile and is approved by an admin.
3. An approved student applies. The business accepts exactly one applicant.
4. The student submits a delivery link. The business reviews it.
5. If the business allows sharing, `/record/<taskId>` shows a public completion
   record. An admin marks the task "paid manually" after arranging payment.

There are no online payments and no escrow. Payment is a manual step.

## Setup (local)

1. Install Node.js 20+ and run `npm install`.
2. Create a project at [supabase.com](https://supabase.com).
3. Copy the env template and fill in the URL and anon key from Project
   Settings > API:
   ```bash
   cp .env.example .env.local
   ```
4. Create the database. In the Supabase SQL Editor, run every file in
   `supabase/migrations/` in filename order (or `npx supabase link
   --project-ref <ref>` followed by `npx supabase db push`).
5. In Supabase, open Authentication > Providers > Email and turn off
   "Confirm email", so a new account is logged in right after sign up.
6. Start the app with `npm run dev` and open http://localhost:3000.
7. Create the first admin. Sign up normally, then run this in the SQL Editor
   (admins are never created from the app):
   ```sql
   update profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
8. Optional: post the pilot tasks and load the demo accounts (see below).

## Local development with Docker (optional)

To try the app without touching your hosted project, run Supabase locally
(requires Docker). It applies every migration and loads the demo accounts:

```bash
npx supabase start -x studio,imgproxy,vector,logflare,edge-runtime,realtime,storage-api,mailpit,postgres-meta,supavisor
npx supabase status -o env   # shows API_URL and ANON_KEY for .env.local
npx supabase stop            # when you are done
```

## Deploy on Vercel

1. Push the repository to GitHub and import it at vercel.com/new.
2. Add the environment variables below for Production (and Preview).
3. Deploy. In Supabase, set Authentication > URL Configuration > Site URL to
   the Vercel URL.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Public anon key (protected by RLS) |
| `TELEGRAM_BOT_TOKEN` | no | Enables Telegram notifications |
| `TELEGRAM_ADMIN_CHAT_ID` | no | Chat that receives the notifications |

Telegram notifications for new tasks and new applications are sent only when
both Telegram variables are set. A Telegram failure never affects the app.

## Pilot tasks and demo accounts

**Pilot tasks.** `supabase/pilot_tasks.sql` posts the seven starting tasks as
real offers from the SkillDay team (testing the site, spreadsheet cleanup,
content work). First sign up a normal business account for the team with a
strong password only the team knows, put its email at the top of the script, and
run it in the SQL Editor. The team must be ready to deliver the inputs, review
the work and pay the student manually. Cancel any task you cannot honour from
`/admin/tasks`.

**Demo accounts.** `supabase/seed.sql` creates three clearly labelled accounts
for the live demo. They have no tasks: post one as the demo business during the
demo. Run `supabase/reset_demo.sql` afterwards to remove them. The `feedback`
table is never touched, and there is no demo admin: use your own admin account
(setup step 7). The seed script generates a random password and prints it in the
SQL Editor notices; no password is stored in this repository. Never use these
accounts for real work.

**Sample people and feedback.** `supabase/demo_people.sql` adds 6 students, 4
businesses and 15 sample feedback rows (Kazakh names, mixed Kazakh, Russian and
English text) so the app does not look empty in demonstrations. This is sample
data, not real tester feedback: never export it or present it as testing
evidence. `supabase/reset_demo.sql` removes exactly these rows, and real
feedback is untouched.

| Account | Email | State |
| --- | --- | --- |
| Business | `demo-business@skillday.demo` | Posts tasks during the demo |
| Student | `demo-student@skillday.demo` | Approved, can apply |
| Student | `demo-pending@skillday.demo` | Waiting for approval |

Demo flow: as the demo business, post a task; as the demo student, apply; as the
demo business, accept the student; deliver and review; then approve the pending
student as admin.

## Project layout

```
app/                 routes (public, auth, student, business, admin, record)
components/          UI and client forms
lib/pricing.ts       the only place fees and totals are computed
lib/validation.ts    zod schemas used by every server action
lib/supabase/        server, browser and proxy helpers
proxy.ts             session refresh and role-based route protection
supabase/migrations/ schema, RLS policies and database functions
supabase/seed.sql    demo accounts (reset with reset_demo.sql)
supabase/pilot_tasks.sql  the real starting catalogue
```

## Security model

- Row Level Security is enabled on every table. State changes (accept an
  applicant, deliver, review, cancel) run through database functions that lock
  the task row, so two businesses clicking at once cannot both win.
- `proxy.ts` redirects by role; pages call `requireRole()`; RLS is the final
  check.
- Students cannot approve themselves or change their role (database trigger).
- Public data: open tasks, the feedback insert, and completion records whose
  business gave share permission.

## Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run lint` lint
- `npx tsc --noEmit` type check

## Regenerating database types

`lib/database.types.ts` is generated. After changing the schema, regenerate it
instead of editing it:

```bash
npx supabase gen types typescript --project-id <your-project-ref> > lib/database.types.ts
```
