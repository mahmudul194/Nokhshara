# Nokshara Deployment Guide (Render + Vercel + Supabase)

## 1. Prerequisites
- **GitHub Repository:** `https://github.com/mahmudul194/Nokhshara.git`
- **Supabase:** Managed PostgreSQL (`DATABASE_URL` pooled `:6543?pgbouncer=true` + `DIRECT_URL` `:5432`) and Storage buckets (`public-media`, `private-kyc`).
- **Google Cloud OAuth 2.0:** Client ID & Secret from your `Nokshara` Google Cloud project.
- **Resend:** API Key (`RESEND_API_KEY`) for transactional and OTP emails.

---

## 2. Backend Deployment on Render (`/server`)

1. In Render, click **New + -> Web Service** and connect `mahmudul194/Nokhshara`.
2. Configure the service:
   - **Name:** `nokshara-api`
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install --include=dev && npx prisma generate && npm run build`
   - **Start Command:** `npx prisma migrate deploy && npm run start:prod`
3. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `PORT` = `4000` (Render sets `PORT` automatically; NestJS reads `process.env.PORT`)
   - `CLIENT_URL` = `https://<your-vercel-app>.vercel.app` (exact frontend origin, no trailing slash)
   - `DATABASE_URL` = `postgresql://postgres.<project-ref>:<password>@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true`
   - `DIRECT_URL` = `postgresql://postgres.<project-ref>:<password>@aws-1-ap-south-1.pooler.supabase.com:5432/postgres`
   - `SUPABASE_URL` = `https://<project-ref>.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY` = `<your-supabase-secret-key>`
   - `SUPABASE_PUBLIC_BUCKET` = `public-media`
   - `SUPABASE_PRIVATE_BUCKET` = `private-kyc`
   - `JWT_ACCESS_SECRET` = `<strong-random-32+-char-secret>` (must match `JWT_ACCESS_SECRET` in Vercel)
   - `JWT_REFRESH_SECRET` = `<different-strong-random-32+-char-secret>`
   - `JWT_ACCESS_EXPIRES_IN` = `15m`
   - `JWT_REFRESH_EXPIRES_DAYS` = `7`
   - `JWT_REMEMBER_REFRESH_EXPIRES_DAYS` = `30`
   - `COOKIE_DOMAIN` = `` (leave blank when using `*.vercel.app` + `*.onrender.com`; set `.yourdomain.com` only if both frontend and API share a custom root domain)
   - `GOOGLE_CLIENT_ID` = `<your-google-oauth-client-id>`
   - `GOOGLE_CLIENT_SECRET` = `<your-google-oauth-client-secret>`
   - `GOOGLE_CALLBACK_URL` = `https://<your-render-service>.onrender.com/api/auth/google/callback`
   - `RESEND_API_KEY` = `<your-resend-api-key>`
   - `EMAIL_FROM` = `Nokshara <onboarding@resend.dev>` (or your verified domain sender e.g. `Nokshara <noreply@nokshara.com>`)
   - `PAYMENT_MODE` = `sandbox`
4. Deploy and verify health check: `https://<your-render-service>.onrender.com/api/health`.
5. Optional initial seed from your local machine or Render Shell:
   ```bash
   npx prisma db seed
   ```

---

## 3. Frontend Deployment on Vercel (`/client`)

1. In Vercel, click **Add New... -> Project** and import `mahmudul194/Nokhshara`.
2. Configure **Project Settings**:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `client`
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
3. Add **Environment Variables** in Vercel:
   - `NEXT_PUBLIC_API_URL` = `https://<your-render-service>.onrender.com/api`
   - `NEXT_PUBLIC_SITE_URL` = `https://<your-vercel-app>.vercel.app`
   - `NEXT_PUBLIC_ADMIN_PATH` = `<your-secret-admin-slug>` (e.g. `nk-9f4a8c2e7b1d`)
   - `JWT_ACCESS_SECRET` = `<exact-same-JWT_ACCESS_SECRET-as-Render>`
4. Deploy and verify your live Vercel URL.

---

## 4. Update Google OAuth Redirect URIs (Production)

In Google Cloud Console -> **Google Auth Platform -> Clients -> Nokshara Web**:
1. Add to **Authorized JavaScript origins**:
   - `https://<your-vercel-app>.vercel.app`
   - `https://<your-render-service>.onrender.com`
2. Add to **Authorized redirect URIs**:
   - `https://<your-render-service>.onrender.com/api/auth/google/callback`
3. When ready for public users, switch **Audience** from `Testing` to `Production` (Publish App).
