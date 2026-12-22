# Bechedaw.com — Community Buy & Sell Marketplace

A full-stack, role-based marketplace for buying and selling pre-owned goods safely and easily.

## Purpose
Bechedaw.com replaces fragmented social media buy-and-sell groups with one verified, searchable marketplace featuring seller verification, moderated listings, secure online payments, buyer reviews, an AI shopping assistant, and role-based dashboards.

## Live URL
- Client: *(add deployed URL)*
- Server API: *(add deployed API URL)*

## Key Features
- **3-Role RBAC:** Buyer (`user`), Seller (`seller` with pending/approved status), and Admin (`admin`)
- **Public Marketplace:** Home, Browse Listings (search, category, condition, location, price range, sort, pagination), Categories, Listing Details, Checkout, About, Contact, Terms, Privacy, Become a Seller, Unauthorized & custom 404
- **Role Dashboards:** Dedicated User, Seller, and Admin dashboards with tables, status badges, confirmation dialogs, and trend charts
- **BetterAuth + JWT:** Session cookies and Bearer JWT authentication with Express verification middleware
- **Bechedaw Assistant (AI):** Floating Gemini-powered shopping chat grounded in real MongoDB listings
- **Payments:** Stripe Checkout integration with server-side amount lookup and webhook verification

## Tech Stack (Client)
- Next.js (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + ShadCN UI + Radix UI
- Framer Motion
- Lucide React icons
- Sonner toast notifications

## Environment Variables
Create `.env.local` (see `.env.example`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Getting Started
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Make sure the backend server (`C:\Project\Bechedaw.com-server`) is running on port `5000` with MongoDB, BetterAuth, Stripe, and Gemini configured.

## Test Credentials
*(Add your seeded Admin, Seller, and Buyer demo accounts before final submission.)*

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@bechedaw.com` | *(set in seed)* |
| Seller | *(set in seed)* | *(set in seed)* |
| Buyer | *(set in seed)* | *(set in seed)* |
