# NAM CMS Website

Next.js 16 App Router based bilingual presentation website with a built-in admin CMS.

## Stack

- Next.js + React + TypeScript + Tailwind CSS
- Neon Postgres via Drizzle ORM
- Vercel Blob for uploaded images, PDFs, and videos
- Cookie/JWT admin sessions
- Sanitized rich-text fields for pages, news, projects, and profiles

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run db:migrate
npm run db:seed
npm run dev
```

Required env vars:

- `DATABASE_URL`
- `BLOB_READ_WRITE_TOKEN`
- `AUTH_SECRET`
- `ADMIN_BOOTSTRAP_EMAIL`
- `ADMIN_BOOTSTRAP_PASSWORD`
- `NEXT_PUBLIC_SITE_URL`

If `DATABASE_URL` is missing, public pages render seeded demo content so the layout can still be previewed. Admin mutations require a real Neon database.

## Admin

- Login: `/admin/login`
- Dashboard: `/admin`
- Managed content: homepage sections, news/categories, people/groups/timeline, pages, projects, media, feedback, settings, users

The seed script creates the first owner admin from `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD`.

## Deployment

1. Create a Neon Postgres database and copy its pooled connection string into `DATABASE_URL`.
2. Create a Vercel Blob store and set `BLOB_READ_WRITE_TOKEN`.
3. Set all env vars in Vercel.
4. Run `npm run db:migrate` and `npm run db:seed` once for the production database.
5. Deploy the app to Vercel.

## Verification

```bash
npm run lint
npm run build
```
