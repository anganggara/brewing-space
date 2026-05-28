# ☕ The Brewing Space

A full-stack cafe ordering web app built for **The Brewing Space** — a specialty coffee shop located in Medan, Indonesia.

Live ordering, Midtrans payment integration, and a real-time admin dashboard.

---

## Features

- **Customer**
  - Browse menu by category (Manual Brew, Espresso, Non-Coffee, Breakfast)
  - Add items to cart, adjust quantity
  - Checkout with Midtrans Snap payment (credit card, QRIS, GoPay, bank transfer)
  - View order status in real time

- **Admin**
  - Dashboard with sales stats (total orders, revenue, pending count)
  - Manage orders — update status (Preparing → Completed)
  - Manage products — add, edit, toggle availability

- **Auth**
  - Email/password registration and login (NextAuth.js + bcrypt)
  - Role-based access control (CUSTOMER / ADMIN)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| Database | PostgreSQL via Supabase |
| ORM | Prisma 5 |
| Auth | NextAuth.js v4 (JWT, CredentialsProvider) |
| Payment | Midtrans Snap |
| Styling | Tailwind CSS |
| Deployment | Vercel (frontend) + Supabase (database) |

---

## Getting Started

### Prerequisites

- Node.js >= 20
- A [Supabase](https://supabase.com) project (PostgreSQL)
- A [Midtrans](https://midtrans.com) account (sandbox is fine)

### 1. Clone & install

```bash
git clone https://github.com/your-username/the-brewing-space.git
cd the-brewing-space
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase Transaction pooler URL (port 6543) |
| `DIRECT_URL` | Supabase Session pooler URL (port 5432) |
| `NEXTAUTH_SECRET` | Random secret — generate with `openssl rand -hex 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` (dev) or your production URL |
| `MIDTRANS_SERVER_KEY` | From Midtrans Dashboard → Settings → Access Keys |
| `MIDTRANS_CLIENT_KEY` | From Midtrans Dashboard → Settings → Access Keys |
| `MIDTRANS_IS_PRODUCTION` | `false` for sandbox, `true` for production |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | Same as `MIDTRANS_CLIENT_KEY` |
| `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION` | Same as `MIDTRANS_IS_PRODUCTION` |
| `TELEGRAM_BOT_TOKEN` | *(Optional)* For order notifications |
| `TELEGRAM_CHAT_ID` | *(Optional)* For order notifications |

> **Note:** Prisma CLI reads `.env` (not `.env.local`). Create a `.env` file with just `DATABASE_URL` and `DIRECT_URL` for migration commands.

### 3. Set up the database

```bash
# Push schema to Supabase
npx prisma db push

# Seed menu items and admin account
npm run db:seed
```

Default admin credentials: `admin@thebrewingspace.id` / `admin123456`

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push the project to GitHub
2. Import it at [vercel.com/new](https://vercel.com/new)
3. Add all variables from `.env.local` in **Settings → Environment Variables**
4. Set `NEXTAUTH_URL` to your production domain (e.g. `https://the-brewing-space.vercel.app`)
5. In Midtrans Dashboard, set the payment notification URL to:
   ```
   https://your-domain.vercel.app/api/payment/callback
   ```

Vercel uses Node 20 by default — the `postinstall: "prisma generate"` script in `package.json` handles Prisma client generation automatically.

---

## Project Structure

```
app/
├── (auth)/          # Login & register pages
├── (customer)/      # Menu, cart, checkout, orders
├── (admin)/         # Dashboard, orders management, products management
├── api/             # API routes (auth, products, cart, orders, payment)
└── page.tsx         # Landing page
components/          # Shared UI components
lib/                 # Prisma client, NextAuth config, payment, Telegram
prisma/
├── schema.prisma    # Database schema
└── seed.ts          # Seed script
```

---

## License

MIT — see [LICENSE](LICENSE).
