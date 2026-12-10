# CPortal

Internal portal for Captain Publishers: users log in and see a grid of internal app links. Admins manage the links (with a global Visible/Hidden switch) and user accounts.

Stack: Next.js (App Router) · shadcn/ui · Drizzle ORM · Neon Postgres · hand-rolled auth (bcrypt + signed JWT cookie).

## Local setup

```bash
cp .env.example .env.local   # then fill in the values
npm i
npm run db:push              # create tables in the database
npm run db:seed              # create the first admin from SEED_ADMIN_*
npm run dev                  # http://localhost:3000
```

Environment variables (`.env.local`):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `SESSION_SECRET` | Cookie signing key, 32+ chars (`openssl rand -base64 32`) |
| `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD` | First admin account (used by `db:seed`) |

Other commands: `npm test`, `npm run lint`, `npm run build`.

## Deploy (Vercel + Neon)

1. Create a Neon project and copy the **pooled** connection string.
2. Push this repo to GitHub and import it in Vercel.
3. In Vercel project settings, set `DATABASE_URL` and `SESSION_SECRET` (the seed variables are only needed locally).
4. Locally, with `DATABASE_URL` in `.env.local` pointing at the Neon database, run `npm run db:push` and `npm run db:seed` once.
5. Deploy. Log in with the seeded admin and add users and projects from the admin pages.

There is no public sign-up: accounts are created only by an admin or the seed script.
