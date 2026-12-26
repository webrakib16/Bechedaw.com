![Bechedaw.com homepage — Buy & Sell Pre-Owned Goods Safely & Easily](public/images/readme-home-hero.png)

# Bechedaw.com — Community Buy & Sell Marketplace

A full-stack, role-based marketplace for buying and selling pre-owned goods safely and easily.

**Client:** Next.js App Router (`C:\Project\Bechedaw.com`)  
**Server:** Express 5 + MongoDB REST API (`C:\Project\Bechedaw.com-server`)

## Live URL
- Client: *(add deployed URL)*
- Server API: *(add deployed API URL)*

## Purpose
Bechedaw.com replaces fragmented social-media buy-and-sell groups with one verified, searchable marketplace. Buyers can discover quality pre-owned items, compare prices, chat with sellers, pay securely, and review purchases. Sellers get a dashboard for listings and sales, while admins moderate listings, users, applications, reviews, reports, and platform analytics.

## Key Features

### Marketplace & Discovery
- **Homepage:** Hero with trust highlights, category grid, featured listings, a 4-slide auto-playing banner carousel (arrows, swipe, hover/focus pause, reduced-motion support), and dynamic testimonials.
- **Browse Listings:** Search, category, condition, location, price range, sort, and pagination powered by MongoDB queries.
- **Listing Details:** Two-column premium layout with:
  - 4-image gallery with thumbnails, active indicator, zoom, fullscreen viewer, keyboard navigation, and broken-image fallback.
  - Price, discount, location, views, posted date, description, and secure Stripe checkout actions.
  - Seller information card with verified badge only when approved, rating, completed paid orders, active listings, location, member-since date, response stats when available, and a View Seller Profile CTA.
  - Specifications & Condition and Delivery & Pickup sections that show only real listing fields.
  - Price Insight computed from valid active comparable listings in the same category, excluding the current listing; hidden when fewer than 2 comparables exist.
  - Product Reviews & Seller Feedback, with separate product-level and seller-level reputation.
  - Ask Seller / Product Inquiries with buyer questions, seller replies, and answered/open states.
  - Similar Products (max 4), More From This Seller (max 4, hidden when empty), and Related Categories.
  - Recently Viewed Products is intentionally excluded from Listing Details.
- **Wishlist and Shopping Cart:** Persistent per-user favorites and cart (using the authenticated API).
- **Categories & Static Pages:** Category browsing, About, Contact, Terms, Privacy, Become a Seller, Unauthorized, and custom 404.

### Reviews, Inquiries & Verification
- Reviews are accepted only from the buyer of a **delivered, paid/completed** order owned by the signed-in account.
- Duplicate reviews per order are prevented by both an application check and a unique MongoDB index.
- Product reviews are scoped to a listing; seller feedback aggregates verified reviews across all of the seller's sales.
- Sellers can reply to inquiries on their own listings; buyers see their own open questions plus answered questions from others.

### Payments (Stripe)
- Server-side price lookup from MongoDB (client-supplied amounts are never trusted).
- Stripe Checkout session creation, redirect callback, and session verification.
- Order/payment lifecycle: `pending` → confirmed/paid → shipped → delivered (or cancelled/refunded).
- Webhook endpoint mounted with raw-body parsing before JSON middleware; requires a real `STRIPE_WEBHOOK_SECRET` in production.

### Roles & Dashboards
- **3-Role RBAC:** Buyer (`user`), Seller (`seller` with pending/approved/rejected status), and Admin (`admin`).
- **Buyer Dashboard:** Orders, payments, reviews, profile, wishlist, and seller application.
- **Seller Dashboard:** Listings CRUD, sales, purchases, payments, profile, and seller analytics.
- **Admin Dashboard:** Users, sellers and applications, categories, listings moderation, orders, payments/transactions, reviews, reports, and platform analytics using MongoDB aggregation pipelines.
- Protected by `RoleGuard` and an authenticated dashboard API client.

### Authentication
- **BetterAuth + JWT:** Email/password login and registration, Google OAuth support, session cookies, and Bearer JWT verification on the API.
- Seller upgrade workflow with auditable applications (`pending` → `approved` / `rejected`).
- Rate limiting, Helmet, CORS restricted to `FRONTEND_URL`, and standardized `{ success, message, data, error }` API responses.

### Bechedaw Assistant (AI)
- Floating Gemini-powered shopping assistant grounded in real approved MongoDB listings and active categories.
- Supports doubts about products, categories, and marketplace navigation without inventing listings.

## Tech Stack

**Client**
- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (CSS tokens in `src/app/globals.css`) + ShadCN/Radix UI (`radix-nova`)
- Lucide icons, Sonner toasts, Framer Motion, Embla Carousel
- BetterAuth client, `next/image`

**Server**
- Node.js + Express 5 + TypeScript
- MongoDB Native Driver (no Mongoose) + Zod validation
- BetterAuth (MongoDB adapter + JWT plugin) + Google OAuth
- Stripe, Google Gemini, bcryptjs
- Helmet, CORS, compression, Morgan, express-rate-limit

## Project Structure

**Client (`C:\Project\Bechedaw.com`)**
```text
src/
  app/
    (auth)/              sign-in, sign-up, forgot-password
    listings/[id]/       Listing Details page and components
    browse/ categories/ cart/ checkout/ wishlist/ sellers/
    dashboard/           user/, seller/, admin/ role dashboards
    about/ contact/ terms/ privacy/ become-seller/ unauthorized/
  components/
    home/                Hero, BannerCarousel, featured sections
    providers/           AuthProvider, CartProvider, WishlistProvider
    shared/              RoleGuard, ConditionBadge, BechedawAssistant, ...
    ui/                  ShadCN primitives
  lib/                   api.ts, auth.ts, format.ts, redirect.ts, utils.ts
  services/              apiProvider.ts, provider.ts, dashboardApi.ts, public services
  types/                 Shared TypeScript types
public/
  images/                logos, hero assets, payment partner marks, README screenshot
  docs/                  Assignment specification PDF
```

**Server (`C:\Project\Bechedaw.com-server`)**
```text
src/
  config/                Database, env, BetterAuth configuration, indexes
  middleware/            Auth/RBAC, error handling
  modules/
    auth/ users/ categories/ listings/ orders/ payments/ reviews/
    inquiries/ favorites/ cart/ reports/ ai/ admin/ testimonials/
  routes/                Root API router + Stripe raw webhook router
  scripts/               seed.ts, seedListingImages.ts, seedListingDetails.ts, ...
  utils/                 apiResponse, param helpers
  app.ts / index.ts      Express app, startup, graceful shutdown
```

## Environment Variables

### Client
Create `.env.local` (or update `.env`) in the client root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Server
Create `.env` in `C:\Project\Bechedaw.com-server`:

**Required**
```env
MONGODB_URI=mongodb+srv://...
MONGODB_DATABASE=bechedaw
BETTER_AUTH_SECRET=your_32_plus_character_secret
BETTER_AUTH_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
```

**Feature-specific / optional**
```env
PORT=5000
NODE_ENV=development
BACKEND_URL=http://localhost:5000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
GEMINI_API_KEY=
GEMINI_MODEL=gemini-1.5-flash
```

## Getting Started

### 1. Start the API server
```bash
cd C:\Project\Bechedaw.com-server
npm install
npm run db:seed   # idempotent demo data (requires MongoDB in .env)
npm run dev       # http://localhost:5000
```

Verify the API:
```bash
curl http://localhost:5000/api/health
```

### 2. Start the client
```bash
cd C:\Project\Bechedaw.com
npm install
npm run dev       # http://localhost:3000
```

Make sure the server origin matches `FRONTEND_URL`; CORS is locked to that origin. Default client API URL is `http://localhost:5000/api`.

## Demo Accounts (Seeded)

All seeded accounts use the password **`Demo@1234`**.

| Role | Email | Notes |
|------|-------|-------|
| Buyer | `buyer@bechedaw.com` | Orders, reviews, favorites; has an eligible unreviewed delivered order on the "Paperback Collection" listing |
| Buyer | `buyer2@bechedaw.com` | Orders and favorites |
| Seller (approved) | `seller@bechedaw.com` | TechHub BD |
| Seller (approved) | `seller2@bechedaw.com` | Nest & Nook |
| Seller (approved) | `seller3@bechedaw.com` | Urban Wheels BD |
| Seller (approved) | `seller4@bechedaw.com` | Tune Room |
| Seller (approved) | `seller5@bechedaw.com` | PlayNest BD |
| Seller (approved) | `seller6@bechedaw.com` | Glow & Care BD |
| Seller (approved) | `seller7@bechedaw.com` | Tiny Feet & Co. |
| Seller (approved) | `seller8@bechedaw.com` | ToolMart BD |
| Seller (pending) | `pending.seller@bechedaw.com` | Pending seller application |
| Seller (rejected) | `rejected.seller@bechedaw.com` | Rejected seller application |

> **Admin:** No admin account is created by the demo seed. Promote an existing user to `role: "admin"` in MongoDB (or use your configured admin account) before testing admin dashboards. Set a known password through registration/auth if you need to sign in.

The seed also creates 12 categories, 78 enriched sample listings with 4 validated images each, delivered/paid orders with verified reviews, 15 product inquiries, favorites, testimonials, and seller applications. Re-running `npm run db:seed` is safe and idempotent.

## Scripts

### Client
| Command | Purpose |
|---------|---------|
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm run build` | Production build + type checks |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | TypeScript check |

### Server
| Command | Purpose |
|---------|---------|
| `npm run dev` | tsx watch mode on port 5000 |
| `npm run build` | Compile TypeScript |
| `npm run start` | Start compiled server |
| `npm run db:seed` | Seed/update demo data and indexes |
| `npm run lint` | ESLint (requires an ESLint 9 config file) |
| `npx tsc --noEmit` | TypeScript check |

## API Overview
Base URL: `http://localhost:5000/api`

- `/auth` — login, register, BetterAuth native endpoints, Google OAuth
- `/users` — profile, seller applications, admin user management
- `/categories` — public list/detail, admin CRUD
- `/listings` — search/filter/sort/pagination, featured, seller listings, create/update/delete, admin moderation, `GET /:id/insights` (requires auth; returns similar products, more-from-seller, related categories, price insight, verified reviews, review eligibility, seller feedback)
- `/orders` — create, list, detail, ship, deliver, cancel
- `/payments` — Stripe checkout session, verify session, redirect callback, payment history
- `/webhooks/stripe` — raw-body Stripe webhook endpoint
- `/reviews` — listing reviews, my reviews, create verified review (delivered + paid order, one per order), admin moderation
- `/inquiries` — list/submit listing questions, seller reply
- `/favorites` — wishlist list/toggle
- `/cart` — cart management
- `/reports` — listing reports
- `/ai` — Bechedaw Assistant chat
- `/admin` — analytics for admin, seller, and user dashboards
- `/testimonials` — public approved testimonials, submission, admin moderation

All API responses use the envelope `{ success, message, data, error }`. Client code calls the API through `apiFetch` in `src/lib/api.ts` (cookie + Bearer token handling).

## Data & Security Notes
- **Server-side truth:** Prices, seller identity, review eligibility, and payment amounts are resolved from MongoDB on the server.
- **Privacy:** Seller phone numbers are not included in public listing responses.
- **Verified reviews:** Only the buyer of a delivered, paid/completed order can review, and only once per order.
- **Auth tokens:** The client stores the Bearer JWT in `localStorage["bechedaw_auth_token"]` and also sends session cookies. Treat this as an existing architectural tradeoff when deploying.
- **Stripe webhook:** Configure a real `STRIPE_WEBHOOK_SECRET` and register the webhook endpoint for production; the verify-session redirect flow works for local/demo checkout.
- **Images:** Seeded listings use validated external image URLs (with 4 distinct images per listing) plus local `/public/images` assets. Remote image hosts must be allowed in `next.config.ts`.

## Quality Checks
```bash
# Client
cd C:\Project\Bechedaw.com
npx tsc --noEmit
npx eslint "src/app/listings/[id]/_components/*.tsx" src/services/apiProvider.ts src/types/listing.ts src/types/index.ts
npm run build

# Server
cd C:\Project\Bechedaw.com-server
npx tsc --noEmit
npm run db:seed
```
