# Technical Documentation

# Cafe Ordering Website

Version: 1.0
Author: Angelina
Status: Draft

---

# Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Database Schema](#4-database-schema)
5. [API Reference](#5-api-reference)
6. [Authentication Flow](#6-authentication-flow)
7. [Payment Integration](#7-payment-integration)
8. [Notification System](#8-notification-system)
9. [Environment Variables](#9-environment-variables)
10. [Deployment Guide](#10-deployment-guide)
11. [Security Considerations](#11-security-considerations)

---

# 1. Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────┐
│                  Client                      │
│         (Next.js - SSR / CSR)                │
└──────────────────┬──────────────────────────┘
                   │ HTTP / HTTPS
┌──────────────────▼──────────────────────────┐
│             Next.js App Router               │
│    (API Routes / Server Actions)             │
├─────────────────────────────────────────────┤
│  Auth Module │ Product │ Cart │ Order/Payment│
└──────┬───────┴────┬────┴──────┴──────┬──────┘
       │            │                   │
┌──────▼────┐  ┌────▼────┐   ┌─────────▼──────┐
│  NextAuth │  │  Prisma │   │ Payment Gateway │
│ (Auth.js) │  │   ORM   │   │  (Midtrans /   │
└───────────┘  └────┬────┘   │   Xendit)      │
                    │         └────────────────┘
              ┌─────▼──────┐
              │ PostgreSQL  │
              │ (Supabase / │
              │    Neon)    │
              └─────────────┘
```

## Request Flow

1. Client sends request to Next.js App Router
2. Server Actions / API Routes handle business logic
3. Prisma ORM queries PostgreSQL database
4. Response returned to client
5. On payment success, payment gateway sends webhook callback
6. Server processes callback and notifies admin via Telegram

---

# 2. Tech Stack

| Layer             | Technology                        | Purpose                            |
| ----------------- | --------------------------------- | ---------------------------------- |
| Frontend          | Next.js 14+ (App Router)          | UI rendering, routing              |
| Styling           | Tailwind CSS + shadcn/ui          | Design system, component library   |
| Backend           | Next.js API Routes / Server Actions | Server-side logic                |
| ORM               | Prisma                            | Type-safe database access          |
| Database          | PostgreSQL                        | Persistent data storage            |
| Auth              | NextAuth / Auth.js v5             | Session management, authentication |
| Payment           | Midtrans or Xendit                | Payment processing                 |
| Notifications     | Telegram Bot API                  | Admin order alerts                 |
| Deployment        | Vercel                            | Hosting, serverless functions      |
| DB Hosting        | Supabase or Neon                  | Managed PostgreSQL                 |

---

# 3. Project Structure

```
cafe-ordering/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (customer)/
│   │   ├── menu/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── cart/
│   │   │   └── page.tsx
│   │   └── checkout/
│   │       └── page.tsx
│   ├── (admin)/
│   │   └── dashboard/
│   │       ├── page.tsx
│   │       ├── products/
│   │       │   └── page.tsx
│   │       └── orders/
│   │           └── page.tsx
│   └── api/
│       ├── auth/
│       │   └── [...nextauth]/
│       │       └── route.ts
│       ├── products/
│       │   └── route.ts
│       ├── cart/
│       │   └── route.ts
│       ├── orders/
│       │   └── route.ts
│       └── payment/
│           ├── initiate/
│           │   └── route.ts
│           └── callback/
│               └── route.ts
├── components/
│   ├── ui/             # shadcn/ui components
│   ├── product-card.tsx
│   ├── cart-item.tsx
│   └── order-status-badge.tsx
├── lib/
│   ├── prisma.ts       # Prisma client singleton
│   ├── auth.ts         # NextAuth config
│   ├── payment.ts      # Payment gateway utils
│   └── telegram.ts     # Telegram notification utils
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── .env.local
├── next.config.ts
└── package.json
```

---

# 4. Database Schema

## Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  CUSTOMER
  ADMIN
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
}

enum OrderStatus {
  PENDING
  PAID
  PREPARING
  COMPLETED
  CANCELLED
}

model User {
  id        String     @id @default(cuid())
  name      String
  email     String     @unique
  password  String
  role      Role       @default(CUSTOMER)
  createdAt DateTime   @default(now())
  cartItems CartItem[]
  orders    Order[]
}

model Product {
  id          String     @id @default(cuid())
  name        String
  description String
  price       Decimal    @db.Decimal(10, 2)
  imageUrl    String
  category    String
  isAvailable Boolean    @default(true)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  cartItems   CartItem[]
}

model CartItem {
  id        String  @id @default(cuid())
  userId    String
  productId String
  quantity  Int     @default(1)
  user      User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId])
}

model Order {
  id            String        @id @default(cuid())
  userId        String
  totalAmount   Decimal       @db.Decimal(10, 2)
  paymentStatus PaymentStatus @default(PENDING)
  orderStatus   OrderStatus   @default(PENDING)
  paymentToken  String?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
  user          User          @relation(fields: [userId], references: [id])
  orderItems    OrderItem[]
}

model OrderItem {
  id                   String  @id @default(cuid())
  orderId              String
  productNameSnapshot  String
  productPriceSnapshot Decimal @db.Decimal(10, 2)
  quantity             Int
  order                Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
}
```

## Entity Relationship Diagram

```
User ──────< CartItem >────── Product
 │
 └──────< Order >────────< OrderItem
```

---

# 5. API Reference

## Authentication

| Method | Endpoint              | Auth   | Description          |
| ------ | --------------------- | ------ | -------------------- |
| POST   | `/api/auth/register`  | None   | Register new user    |
| POST   | `/api/auth/login`     | None   | Login (NextAuth)     |
| POST   | `/api/auth/signout`   | User   | Logout               |

### POST `/api/auth/register`

**Request Body:**
```json
{
  "name": "string",
  "email": "string",
  "password": "string (min 8 chars)"
}
```

**Response `201`:**
```json
{
  "id": "string",
  "name": "string",
  "email": "string"
}
```

**Errors:** `400` validation error, `409` email already exists

---

## Products

| Method | Endpoint              | Auth   | Description              |
| ------ | --------------------- | ------ | ------------------------ |
| GET    | `/api/products`       | None   | List all available products |
| GET    | `/api/products/[id]`  | None   | Get product detail       |
| POST   | `/api/products`       | Admin  | Create product           |
| PUT    | `/api/products/[id]`  | Admin  | Update product           |
| DELETE | `/api/products/[id]`  | Admin  | Delete product           |

### GET `/api/products`

**Query Params:** `?category=string&available=boolean`

**Response `200`:**
```json
[
  {
    "id": "string",
    "name": "string",
    "description": "string",
    "price": "number",
    "imageUrl": "string",
    "category": "string",
    "isAvailable": true
  }
]
```

### POST `/api/products` _(Admin only)_

**Request Body:** `multipart/form-data`

| Field         | Type    | Required |
| ------------- | ------- | -------- |
| name          | string  | Yes      |
| description   | string  | Yes      |
| price         | number  | Yes      |
| category      | string  | Yes      |
| image         | file    | Yes      |
| isAvailable   | boolean | No       |

---

## Cart

| Method | Endpoint          | Auth | Description            |
| ------ | ----------------- | ---- | ---------------------- |
| GET    | `/api/cart`       | User | Get current user cart  |
| POST   | `/api/cart`       | User | Add item to cart       |
| PUT    | `/api/cart/[id]`  | User | Update item quantity   |
| DELETE | `/api/cart/[id]`  | User | Remove item from cart  |

### POST `/api/cart`

**Request Body:**
```json
{
  "productId": "string",
  "quantity": 1
}
```

**Business Rules:**
- `quantity` must be >= 1
- Product must exist and `isAvailable` must be `true`
- If the product is already in cart, quantity is incremented

---

## Orders

| Method | Endpoint              | Auth  | Description               |
| ------ | --------------------- | ----- | ------------------------- |
| POST   | `/api/orders`         | User  | Create order + get payment token |
| GET    | `/api/orders`         | Admin | List all orders           |
| GET    | `/api/orders/[id]`    | User  | Get order detail          |
| PUT    | `/api/orders/[id]`    | Admin | Update order status       |

### POST `/api/orders`

Atomically:
1. Creates the `Order` record
2. Creates `OrderItem` records with price snapshots
3. Clears the user's cart
4. Initiates payment with the gateway
5. Returns payment token/redirect URL

**Request Body:**
```json
{
  "customerName": "string",
  "customerEmail": "string",
  "customerPhone": "string"
}
```

**Response `201`:**
```json
{
  "orderId": "string",
  "paymentToken": "string",
  "redirectUrl": "string"
}
```

---

## Payment Callback

| Method | Endpoint                  | Auth   | Description                    |
| ------ | ------------------------- | ------ | ------------------------------ |
| POST   | `/api/payment/callback`   | None*  | Payment gateway webhook handler |

> \* Secured via signature verification from payment gateway, not session auth.

### Callback Handling Logic

```
1. Verify webhook signature
2. Find order by transaction ID
3. Check for idempotency (skip if already processed)
4. Update paymentStatus and orderStatus
5. Send Telegram notification to admin
6. Return 200 OK
```

---

# 6. Authentication Flow

## Registration

```
Client → POST /api/auth/register
       → Validate input
       → Hash password with bcrypt (salt rounds: 12)
       → Save User to DB with role: CUSTOMER
       → Return user data (no password)
```

## Login (NextAuth Credentials Provider)

```
Client → POST /api/auth/login (NextAuth)
       → Verify email exists
       → Compare password hash (bcrypt.compare)
       → Create JWT session
       → Return session token via cookie
```

## Session Strategy

- **Strategy:** JWT
- **Session expiry:** 30 days
- **Admin route protection:** Middleware checks `session.user.role === "ADMIN"`
- **Customer route protection:** Middleware checks authenticated session

## Middleware (`middleware.ts`)

```ts
// Protect admin routes
matcher: ['/dashboard/:path*', '/api/products', '/api/orders']
// Redirect unauthenticated users to /login
```

---

# 7. Payment Integration

## Provider: Midtrans (recommended) or Xendit

## Midtrans Integration Flow

```
1. Customer clicks "Pay"
2. Server creates Order, calls Midtrans /charge
3. Midtrans returns snap_token
4. Client opens Midtrans Snap popup with snap_token
5. Customer completes payment
6. Midtrans sends webhook to POST /api/payment/callback
7. Server verifies signature, updates order status
8. Admin receives Telegram notification
```

## Signature Verification (Midtrans)

```ts
// lib/payment.ts
import crypto from 'crypto'

export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  incomingSignature: string
): boolean {
  const payload = `${orderId}${statusCode}${grossAmount}${serverKey}`
  const computed = crypto.createHash('sha512').update(payload).digest('hex')
  return computed === incomingSignature
}
```

## Idempotency Guard

```ts
// In callback handler
const order = await prisma.order.findUnique({ where: { id: orderId } })
if (order?.paymentStatus === 'PAID') {
  return Response.json({ message: 'Already processed' }, { status: 200 })
}
```

## Payment Status Mapping

| Midtrans Status  | App `paymentStatus` | App `orderStatus` |
| ---------------- | ------------------- | ----------------- |
| `settlement`     | `PAID`              | `PAID`            |
| `pending`        | `PENDING`           | `PENDING`         |
| `deny` / `expire`/ `cancel` | `FAILED` | `CANCELLED`  |

---

# 8. Notification System

## Channel: Telegram Bot API

### Setup

1. Create a Telegram Bot via [@BotFather](https://t.me/BotFather), get `BOT_TOKEN`
2. Get admin's `CHAT_ID` by messaging the bot and calling `/getUpdates`

### Notification Utility

```ts
// lib/telegram.ts
export async function sendTelegramNotification(message: string): Promise<void> {
  const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: process.env.TELEGRAM_CHAT_ID,
      text: message,
      parse_mode: 'HTML',
    }),
  })
}
```

### Notification Message Format

```
🛒 <b>New Order Received!</b>

Order ID: #CLK123ABC
Customer: Angelina
Total: Rp 85.000

Items:
- Espresso x2 — Rp 40.000
- Croissant x1 — Rp 45.000

Status: PAID ✅
```

---

# 9. Environment Variables

Create `.env.local` in the project root:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/cafe_ordering"

# NextAuth
NEXTAUTH_SECRET="your-random-secret-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"

# Payment Gateway (Midtrans)
MIDTRANS_SERVER_KEY="your-midtrans-server-key"
MIDTRANS_CLIENT_KEY="your-midtrans-client-key"
MIDTRANS_IS_PRODUCTION="false"

# Telegram
TELEGRAM_BOT_TOKEN="your-telegram-bot-token"
TELEGRAM_CHAT_ID="your-admin-chat-id"
```

> Never commit `.env.local` to version control. Add it to `.gitignore`.

---

# 10. Deployment Guide

## Vercel Deployment

### Steps

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel --prod
```

### Vercel Environment Variables

Set all variables from section 9 in the Vercel dashboard under **Project > Settings > Environment Variables**.

### Database (Supabase or Neon)

1. Create a new project on [Supabase](https://supabase.com) or [Neon](https://neon.tech)
2. Copy the **connection string** (pooled connection recommended for serverless)
3. Set as `DATABASE_URL` in Vercel env vars

### Post-Deploy

```bash
# Run Prisma migrations on production DB
npx prisma migrate deploy

# Seed admin user (optional)
npx prisma db seed
```

### Webhook URL for Payment Gateway

After deployment, configure the payment callback URL in the Midtrans/Xendit dashboard:

```
https://your-domain.vercel.app/api/payment/callback
```

---

# 11. Security Considerations

## Password Hashing

- Use `bcryptjs` with salt rounds of **12**
- Never store or log plain-text passwords

## Protected Routes

- All admin API routes check `session.user.role === "ADMIN"` server-side
- Middleware redirects unauthenticated requests to `/login`

## Input Validation

- Validate all request bodies using **Zod** schemas before processing
- Sanitize user input to prevent SQL injection (Prisma handles this by default via parameterized queries)

## Server-Side Price Validation

- **Never trust client-side price.** Always recalculate `totalAmount` on the server from the database product prices at checkout time.

```ts
// Correct: fetch price from DB, not from client
const products = await prisma.product.findMany({
  where: { id: { in: cartProductIds } }
})
const total = products.reduce((sum, p) => sum + p.price * quantityMap[p.id], 0)
```

## Payment Webhook Security

- Always verify the payment gateway signature before processing a callback
- Return `200 OK` even for invalid/duplicate callbacks to prevent retries

## CSRF Protection

- NextAuth handles CSRF tokens for auth endpoints automatically
- For other mutations, use Server Actions (which are CSRF-safe by design)

## HTTP Headers

Configure security headers in `next.config.ts`:

```ts
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
]
```

---

_Last updated: May 28, 2026_
