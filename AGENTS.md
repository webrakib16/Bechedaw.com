<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Bechedaw.com — Agent Guide

Assignment spec: `public/docs/Assignment-10_CAT_0004.pdf`. Two separate repos:
- **Client** (this repo): Next.js App Router at `C:\Project\Bechedaw.com`
- **Server**: Express 5 + MongoDB at `C:\Project\Bechedaw.com-server` (has its own `AGENTS.md`; read it before backend work)

## Commands
- Client: `npm run dev`, `npm run build`, `npm run lint` (no args; runs ESLint). There is no test script or typecheck script — use `npx tsc --noEmit`.
- Server: `npm run dev` (tsx watch, port 5000), `npm run build`, `npm start`, `npm run lint`, `npm run db:seed`.
- Full-stack work needs the server running. Client reads `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api`). Server CORS is locked to `FRONTEND_URL`; if you change the client port/origin, update server `.env` too.
- Server `.env` requires MongoDB, BetterAuth, Google OAuth, Stripe, and Gemini keys (see server README). Health check: `GET /api/health`.

## Framework quirks
- Next 16.5.3 / React 19.3.1 with React Compiler enabled (`next.config.ts`). Route props use generated globals like `LayoutProps<"/">`.
- Tailwind v4 is configured entirely in `src/app/globals.css` (no `tailwind.config`), with `@tailwindcss/turbopack` wired as a loader for `*.css` in `next.config.ts`. App-specific colors are CSS tokens (`brand-*`, `clay`, `pine`, etc.) exposed via `@theme inline`; use those tokens, not raw hex, when possible.
- `next/image` remote images are only allowed for `images.unsplash.com`; other remote hosts need a `remotePatterns` entry in `next.config.ts`.
- ShadCN style is `radix-nova` (`components.json`); primitives live in `src/components/ui`, shared app components in `src/components/shared`, path alias `@/* -> src/*`.
- The two `nextjs-*` blocks above are maintained by the Next.js CLI; leave them in place.

## Data & auth (important)
- Backend envelope is `{ success, message, data, error }`. Use `apiFetch` from `src/lib/api.ts`; it unwraps the envelope, throws `ApiError(message, status, details)`, sends cookies, and attaches Bearer JWT from `localStorage["bechedaw_auth_token"]`. Don't call `fetch` to the backend directly from components.
- `AuthProvider` (`src/components/providers/AuthProvider.tsx`, mounted in root layout) is the only live auth integration: `/auth/login`, `/auth/register` (expect `data: { token?, user }`), `/users/me`, `/auth/sign-out`. Use `useAuth()`. Dashboard routes have no auth guard and their role layouts pass hardcoded display names to `DashboardShell`.
- Client types use `id`; raw MongoDB documents use `_id`. `src/services/apiProvider.ts` maps `_id ?? id` and handles populated `categoryId`/`sellerId`; preserve this mapping when adding endpoints.
- Public pages get data through `src/services/*.service.ts` -> `marketplaceProvider` (`src/services/provider.ts`) -> `apiProvider`. `apiProvider` fetches with `next: { revalidate: 30 }` and silently falls back to `mockProvider` on network error or empty results — a broken backend can look like working mock data. `getSellerById` always uses mock data.
- Dashboards are still mock/client-state only: everything under `src/app/dashboard/**` reads `src/services/dashboard.service.ts` (reads `src/data/mock/dashboard.ts`) and mutations are local state. Likewise `BecomeSellerForm` doesn't call the API. Live backend calls currently exist only in auth, checkout (`POST /orders`, then `POST /payments/checkout-session` for Stripe), and the assistant (`POST /ai/chat`). Checkout's SSLCommerz option only creates the order and redirects to the orders dashboard.
- Money/date formatting: use `formatPrice` (BDT) and `formatDate` from `src/lib/format.ts`.

## Server boundary (when editing `../Bechedaw.com-server`)
- Feature-module layout `src/modules/<module>/{routes,controllers,Models,validation}`; shared code in `src/config`, `src/middleware`, `src/utils`. Entry is `src/index.ts` (app in `src/app.ts`); all routes mount under `/api` in `src/routes/index.ts`.
- MongoDB Native Driver only — no Mongoose. Zod validation, BetterAuth + JWT, response envelope helper in `src/utils/apiResponse.ts`.
- Stripe webhook `/api/webhooks` is mounted with `express.raw` before `express.json()`; keep that ordering. Default BetterAuth handler at `/api/auth` must keep `req.url = req.originalUrl`.
