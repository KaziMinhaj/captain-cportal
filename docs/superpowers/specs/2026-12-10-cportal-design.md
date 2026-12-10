# CPortal v1 — Design

**Status:** Approved 2026-12-10

## Intent
An internal portal for the MIS team's users: log in once and see every internal app link in one place, so nobody has to hunt for links.

## Goals
- Username/password login, two roles: `user`, `admin`.
- Admin creates, edits, deletes projects (name + access link).
- Admin toggles each project Visible/Hidden globally. Hidden projects are shown to no regular user.
- Users see a clean grid of visible projects; clicking opens the link in a new tab.

## Non-goals (v1)
SSO, per-user access, user-side hiding, search, icons, favorites, public sign-up.

## Anti-goals
- Anything that makes v1 heavy to run or maintain.
- Plaintext passwords; unauthenticated access to any page but `/login`.

## Constraints
- Next.js (App Router, TypeScript), hosted on Vercel.
- UI: shadcn/ui — the company standard for all apps; no other component library.
- Database: Neon Postgres.

## Approaches considered
- **A. Simple built-in auth (chosen):** bcrypt hashes + signed httpOnly session cookie (JWT via `jose`). Fewest moving parts, easy to read.
- **B. Auth.js Credentials:** easier future SSO, but Credentials mode needs extra role/session plumbing — more than v1 needs.
- SQLite was dropped: Vercel's filesystem is ephemeral. Hosted auth (Clerk/Auth0) dropped as paid/external overkill.

## Decided
- Drizzle ORM + `@neondatabase/serverless` (builder's call, user OK'd design).
- Tables: `users` (id, username unique, password_hash, role, created_at), `projects` (id, name, url, visible, created_at).
- Pages: `/login`, `/` (grid of visible projects), `/admin/projects`, `/admin/users` (add user, reset password, delete).
- Middleware redirects unauthenticated requests to `/login`; non-admins blocked from `/admin/*`.
- Seed script creates first admin from env vars.
- Env: `DATABASE_URL`, `SESSION_SECRET`, `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD`.

## Left to the builder
Visual styling within shadcn/ui defaults (clean, card grid, responsive), exact component structure, validation messages.
