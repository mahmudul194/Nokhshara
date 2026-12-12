# Deployment Guide — Rosher Marketplace

## Architecture Split

- `/client` -> **Vercel** (Next.js App Router SSR/ISR, edge headers, image optimization)
- `/server` -> **Railway / Render / Fly.io** (persistent Node.js host required for `@nestjs/schedule` cron jobs and payment webhooks)
- **Supabase** -> PostgreSQL (`DATABASE_URL` pooled + `DIRECT_URL` direct) + Storage buckets (`public-media`, `private-kyc`)

## 1. Supabase Setup

1. Create a Supabase project.
2. Create two Storage buckets:
   - `public-media` (Public)
   - `private-kyc` (Private — accessed only via NestJS signed URLs)
3. Run Prisma migrations from `/server`:
   ```bash
   npx prisma migrate deploy
   psql "$DIRECT_URL" -f prisma/sql/constraints_and_rls.sql
   npx prisma db seed
   ```

## 2. Backend (`/server` on Railway / Render / Fly.io)

- Build command: `npm install && npx prisma generate && npm run build`
- Start command: `npm run start:prod`
- Health check path: `/api/health`
- Required environment variables (see `server/.env.example`):
  - `PORT`, `NODE_ENV=production`, `CLIENT_URL`
  - `DATABASE_URL` (pooled with `?pgbouncer=true`), `DIRECT_URL`
  - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PUBLIC_BUCKET`, `SUPABASE_PRIVATE_BUCKET`
  - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` (`https://<api-domain>/api/auth/google/callback`)
  - `RESEND_API_KEY`, `EMAIL_FROM`
  - `PAYMENT_MODE` (`sandbox` or `live`) + gateway secrets (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SSLCOMMERZ_*`, `BKASH_*`, `NAGAD_*`, `PAYPAL_*`)

## 3. Frontend (`/client` on Vercel)

- Root Directory: `client`
- Build command: `npm run build`
- Required environment variables (see `client/.env.example`):
  - `NEXT_PUBLIC_API_URL` (`https://<api-domain>/api`)
  - `NEXT_PUBLIC_SITE_URL` (`https://<client-domain>`)
  - `JWT_ACCESS_SECRET` (must match server `JWT_ACCESS_SECRET` for middleware `jose` verification)

## 4. Google OAuth Redirect URIs

Add the following Authorized Redirect URI in Google Cloud Console:
- Local: `http://localhost:4000/api/auth/google/callback`
- Production: `https://<api-domain>/api/auth/google/callback`
