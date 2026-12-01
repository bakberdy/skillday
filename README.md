# SkillDay MVP

A marketplace that connects digitally skilled university students with small
businesses that need a bounded 2-8 hour digital task. Built for SDU CSS 468
Digital Marketing (Project 2).

Stack: Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, Supabase
(Postgres, Auth, Row Level Security), `@supabase/ssr`.

See [CLAUDE.md](CLAUDE.md) for the product scope, schema and rules.

## Setup

1. Install Node.js 20+ and run `npm install`.
2. Create a project at [supabase.com](https://supabase.com).
3. Copy the env template and fill in your keys (Project Settings > API):
   ```bash
   cp .env.example .env.local
   ```
4. Apply the schema. Either paste
   `supabase/migrations/20261201000000_initial_schema.sql` into the Supabase
   SQL Editor and run it, or use the CLI:
   ```bash
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```
5. In Supabase, go to Authentication > Providers > Email and turn off
   "Confirm email" for local testing and the demo, so sign up logs you in
   immediately.
6. Start the app:
   ```bash
   npm run dev
   ```
7. Open http://localhost:3000/auth/signup and create a student and a business
   account.
8. Create the first admin: sign up normally, then run this in the SQL Editor
   (admins are never created from the app):
   ```sql
   update profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
9. Optional: generate typed DB access with
   `npx supabase gen types typescript --project-id <ref> > lib/database.types.ts`
   (generated file, do not edit by hand).

## Route protection

`proxy.ts` (Next.js 16's name for middleware) refreshes the Supabase session
and redirects by role: `/student/*` needs `student`, `/business/*` needs
`business`, `/admin/*` needs `admin`. Pages repeat the check with
`requireRole()` in `lib/auth.ts`, and RLS enforces access in the database.

## Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run lint` lint
