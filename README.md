# UAE Journey OS

React + Vite + Tailwind + Supabase, deployed on Vercel.

## Status
**Phase 1 (Foundation) is complete:** auth, design system, responsive navigation, database with Row Level Security, live dashboard, settings.

| Phase | Scope | Status |
|---|---|---|
| 1 | Foundation | Done |
| 2 | Career: companies, jobs, interviews | Done. CV versions and follow-ups come with the Documents phase |
| 3 | Calendar, tasks, activities, habits, journal | Done (recurring tasks and reminders still to do) |
| 4 | UAE map | Started: search, save places, satellite, my location. Routes, GPS tracking, directions next |
| 5 | Transport | Planned |
| 6 | Document vault | Planned |
| 7 | Finance | Planned |
| 8 | Personal management, emergency centre | Planned |
| 9 | AI assistant, global search, offline, notifications | Planned |
| 10 | Testing and hardening | Planned |

## Run locally
```
npm install
cp .env.example .env     # add your Supabase URL and anon key
npm run dev
```

## Setup
1. Create a Supabase project and run `supabase/migrations/0001_foundation.sql` in the SQL Editor.
2. Put the Project URL and **anon** key in `.env` (never the service_role key).
3. Push to GitHub, import into Vercel, add the same two variables, deploy.
4. Supabase → Authentication → URL Configuration: set Site URL to your Vercel URL.
