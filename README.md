# Nokshara — Multi-Vendor Minimalist Fashion & Apparel Marketplace

Two independent projects: `/client` (Next.js App Router) and `/server` (NestJS + Prisma + Supabase PostgreSQL/Storage).

## Prerequisites

- Node.js 20+ and npm
- Supabase project (PostgreSQL + Storage buckets: `public-media`, `private-kyc`)
- Google OAuth 2.0 credentials (optional for local email/password testing)
- Resend API key (optional; logs email payloads in local sandbox when omitted)

## 1. Backend (`/server`)

```bash
cd server
npm install
cp .env.example .env
# Fill DATABASE_URL (pooled, pgbouncer=true) and DIRECT_URL (direct) in .env
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

- API runs on `http://localhost:4000/api`
- Swagger OpenAPI docs at `http://localhost:4000/api/docs`
- Tests: `npm test`
- Verify all DB images exist on disk: `npx tsx scripts/verify-images.ts`
- Seeded Admin credentials (configurable via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env`): `admin@nokshara.store` / `Admin@12345`

## 2. Frontend (`/client`)

```bash
cd client
npm install
cp .env.example .env.local
npm run dev
```

- App runs on `http://localhost:3000`
- Type check: `npm run typecheck`
- Build: `npm run build`
- E2E tests: `npm run test:e2e`
